// Strict JSON wire-profile reader (EYE-D-SCH1 S2 A, decided 2026-11-23):
//
// Refuses before parsing:
//   - Byte-order mark (BOM) at the start
//   - Invalid UTF-8 (fatal decode, never replaced with U+FFFD)
//   - Number with fraction (1.0) or exponent (1e3)
//   - Negative zero (-0)
//   - Duplicate keys in objects, comparing keys after unescaping
//   - Lone surrogate escapes (e.g. \ud800)
//   - Integer token outside -(2^53 - 1) to 2^53 - 1
//
// Text is kept exactly as written without Unicode normalization (NFC/NFD).
// Refuses; never normalizes or repairs.

export class StrictJsonError extends Error {
  constructor(message, code = "ERR_STRICT_JSON") {
    super(message);
    this.name = "StrictJsonError";
    this.code = code;
  }
}

const MAX_SAFE_INTEGER = 9007199254740991n;
const MIN_SAFE_INTEGER = -9007199254740991n;

function validateAndScan(text) {
  let i = 0;
  const n = text.length;

  function skipWhitespace() {
    while (i < n) {
      const c = text.charCodeAt(i);
      if (c === 0x20 || c === 0x09 || c === 0x0a || c === 0x0d) {
        i++;
      } else {
        break;
      }
    }
  }

  function parseString() {
    if (text[i] !== '"') {
      throw new StrictJsonError(`Expected '"' at index ${i}`, "ERR_SYNTAX");
    }
    i++; // consume opening quote
    let unescaped = "";
    while (i < n) {
      const c = text[i];
      if (c === '"') {
        i++; // consume closing quote
        return unescaped;
      }
      if (c.charCodeAt(0) < 0x20) {
        throw new StrictJsonError(`Unescaped control character in string at index ${i}`, "ERR_SYNTAX");
      }
      if (c === "\\") {
        i++;
        if (i >= n) throw new StrictJsonError("Unterminated string escape", "ERR_SYNTAX");
        const esc = text[i];
        if (esc === '"' || esc === "\\" || esc === "/") {
          unescaped += esc;
          i++;
        } else if (esc === "b") {
          unescaped += "\b";
          i++;
        } else if (esc === "f") {
          unescaped += "\f";
          i++;
        } else if (esc === "n") {
          unescaped += "\n";
          i++;
        } else if (esc === "r") {
          unescaped += "\r";
          i++;
        } else if (esc === "t") {
          unescaped += "\t";
          i++;
        } else if (esc === "u") {
          if (i + 4 >= n) throw new StrictJsonError("Invalid unicode escape", "ERR_SYNTAX");
          const hex = text.slice(i + 1, i + 5);
          if (!/^[0-9a-fA-F]{4}$/.test(hex)) {
            throw new StrictJsonError(`Invalid unicode escape \\u${hex}`, "ERR_SYNTAX");
          }
          const code = parseInt(hex, 16);
          if (code >= 0xd800 && code <= 0xdbff) {
            // High surrogate: must be followed immediately by \uDC00..\uDFFF
            if (i + 5 < n && text[i + 5] === "\\" && text[i + 6] === "u") {
              const hex2 = text.slice(i + 7, i + 11);
              if (/^[0-9a-fA-F]{4}$/.test(hex2)) {
                const code2 = parseInt(hex2, 16);
                if (code2 >= 0xdc00 && code2 <= 0xdfff) {
                  const codepoint = ((code - 0xd800) << 10) + (code2 - 0xdc00) + 0x10000;
                  unescaped += String.fromCodePoint(codepoint);
                  i += 11;
                  continue;
                }
              }
            }
            throw new StrictJsonError(`Lone high surrogate \\u${hex}`, "ERR_LONE_SURROGATE");
          } else if (code >= 0xdc00 && code <= 0xdfff) {
            throw new StrictJsonError(`Lone low surrogate \\u${hex}`, "ERR_LONE_SURROGATE");
          } else {
            unescaped += String.fromCharCode(code);
            i += 5;
          }
        } else {
          throw new StrictJsonError(`Invalid escape character \\${esc}`, "ERR_SYNTAX");
        }
      } else {
        unescaped += c;
        i++;
      }
    }
    throw new StrictJsonError("Unterminated string", "ERR_SYNTAX");
  }

  function parseNumber() {
    const start = i;
    if (text[i] === "-") {
      i++;
    }
    if (i >= n) throw new StrictJsonError("Unexpected end of number", "ERR_SYNTAX");

    if (text[i] === "0") {
      i++;
      if (i < n && text[i] >= "0" && text[i] <= "9") {
        throw new StrictJsonError("Leading zeros forbidden in JSON", "ERR_SYNTAX");
      }
    } else if (text[i] >= "1" && text[i] <= "9") {
      while (i < n && text[i] >= "0" && text[i] <= "9") {
        i++;
      }
    } else {
      throw new StrictJsonError(`Expected digit at index ${i}`, "ERR_SYNTAX");
    }

    if (i < n && text[i] === ".") {
      throw new StrictJsonError("Number with fraction is forbidden", "ERR_NUMBER_FRACTION");
    }
    if (i < n && (text[i] === "e" || text[i] === "E")) {
      throw new StrictJsonError("Number with exponent is forbidden", "ERR_NUMBER_EXPONENT");
    }

    const token = text.slice(start, i);
    if (token === "-0") {
      throw new StrictJsonError("Negative zero is forbidden", "ERR_NUMBER_MINUS_ZERO");
    }

    let val;
    try {
      val = BigInt(token);
    } catch {
      throw new StrictJsonError(`Invalid integer token ${token}`, "ERR_SYNTAX");
    }

    if (val > MAX_SAFE_INTEGER || val < MIN_SAFE_INTEGER) {
      throw new StrictJsonError(`Integer token ${token} outside safe range`, "ERR_NUMBER_OUT_OF_RANGE");
    }
  }

  function parseObject() {
    i++; // consume '{'
    skipWhitespace();
    if (i < n && text[i] === "}") {
      i++; // consume '}'
      return;
    }
    const seenKeys = new Set();
    while (i < n) {
      skipWhitespace();
      if (text[i] !== '"') {
        throw new StrictJsonError(`Expected string key in object at index ${i}`, "ERR_SYNTAX");
      }
      const key = parseString();
      if (seenKeys.has(key)) {
        throw new StrictJsonError(`Duplicate object key '${key}'`, "ERR_DUPLICATE_KEY");
      }
      seenKeys.add(key);

      skipWhitespace();
      if (i >= n || text[i] !== ":") {
        throw new StrictJsonError(`Expected ':' after key at index ${i}`, "ERR_SYNTAX");
      }
      i++; // consume ':'

      parseValue();

      skipWhitespace();
      if (i < n && text[i] === ",") {
        i++; // consume ','
        skipWhitespace();
        continue;
      }
      if (i < n && text[i] === "}") {
        i++; // consume '}'
        return;
      }
      throw new StrictJsonError(`Expected ',' or '}' in object at index ${i}`, "ERR_SYNTAX");
    }
    throw new StrictJsonError("Unterminated object", "ERR_SYNTAX");
  }

  function parseArray() {
    i++; // consume '['
    skipWhitespace();
    if (i < n && text[i] === "]") {
      i++; // consume ']'
      return;
    }
    while (i < n) {
      parseValue();
      skipWhitespace();
      if (i < n && text[i] === ",") {
        i++; // consume ','
        skipWhitespace();
        continue;
      }
      if (i < n && text[i] === "]") {
        i++; // consume ']'
        return;
      }
      throw new StrictJsonError(`Expected ',' or ']' in array at index ${i}`, "ERR_SYNTAX");
    }
    throw new StrictJsonError("Unterminated array", "ERR_SYNTAX");
  }

  function parseLiteral(expected) {
    if (text.startsWith(expected, i)) {
      i += expected.length;
    } else {
      throw new StrictJsonError(`Unexpected token at index ${i}`, "ERR_SYNTAX");
    }
  }

  function parseValue() {
    skipWhitespace();
    if (i >= n) throw new StrictJsonError("Unexpected end of input", "ERR_SYNTAX");
    const c = text[i];
    if (c === '"') {
      parseString();
    } else if (c === "{") {
      parseObject();
    } else if (c === "[") {
      parseArray();
    } else if (c === "t") {
      parseLiteral("true");
    } else if (c === "f") {
      parseLiteral("false");
    } else if (c === "n") {
      parseLiteral("null");
    } else if (c === "-" || (c >= "0" && c <= "9")) {
      parseNumber();
    } else {
      throw new StrictJsonError(`Unexpected character '${c}' at index ${i}`, "ERR_SYNTAX");
    }
  }

  parseValue();
  skipWhitespace();
  if (i !== n) {
    throw new StrictJsonError(`Unexpected trailing data at index ${i}`, "ERR_SYNTAX");
  }
}

/**
 * Strict wire-profile JSON reader (EYE-D-SCH1 S2 A).
 * @param {Buffer | Uint8Array} bytes
 * @returns {any} parsed value
 */
export function readStrict(bytes) {
  if (!Buffer.isBuffer(bytes) && !(bytes instanceof Uint8Array)) {
    throw new StrictJsonError("readStrict requires a Buffer or Uint8Array", "ERR_INVALID_INPUT");
  }

  // Refuse BOM at start
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    throw new StrictJsonError("Byte-order mark is forbidden", "ERR_BOM");
  }

  // Fatal UTF-8 decode
  let text;
  try {
    const decoder = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
    text = decoder.decode(bytes);
  } catch (err) {
    throw new StrictJsonError(`Invalid UTF-8: ${err.message}`, "ERR_INVALID_UTF8");
  }

  // Scan and validate profile before parsing
  validateAndScan(text);

  try {
    return JSON.parse(text);
  } catch (err) {
    throw new StrictJsonError(`JSON.parse failed: ${err.message}`, "ERR_SYNTAX");
  }
}
