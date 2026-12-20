// Lightweight JSON -> YAML serializer shared by the popup, the Groww FAB and
// the ChatGPT content script. YAML is ~20-30% more token-efficient than JSON,
// which leaves more of the model's context for the actual analysis.
//
// Loaded as a classic script (manifest content_scripts / popup.html), so the
// top-level function declaration becomes a global in that context. Also
// exported for Node so it can be unit tested.

var YAML_RESERVED = /^(true|false|yes|no|on|off|null|~)$/i;
var YAML_INDICATOR_START = /^[-?:,[\]{}#&*!|>'"%@`]/;

// Return a YAML-safe scalar for a string, quoting only when needed.
function yamlString(str) {
  if (str === "") return '""';
  const needsQuotes =
    str.includes("\n") ||
    str.includes(": ") ||
    str.endsWith(":") ||
    str.includes(" #") ||
    /^[\d\s]/.test(str) ||
    /\s$/.test(str) ||
    YAML_INDICATOR_START.test(str) ||
    YAML_RESERVED.test(str);
  // JSON strings are valid YAML double-quoted scalars, with escapes handled.
  return needsQuotes ? JSON.stringify(str) : str;
}

function jsonToYaml(obj, indent = 0) {
  const spaces = "  ".repeat(indent);
  let yaml = "";

  if (obj === null || obj === undefined) {
    return "null";
  }

  if (typeof obj === "string") {
    return yamlString(obj);
  }

  if (typeof obj === "number" || typeof obj === "boolean") {
    return String(obj);
  }

  if (Array.isArray(obj)) {
    if (obj.length === 0) {
      return "[]";
    }
    // Arrays of simple values use compact flow style: [a, "b c", 3]
    if (
      obj.every((item) => typeof item === "string" || typeof item === "number")
    ) {
      return (
        "[" +
        obj
          .map((item) => (typeof item === "string" ? JSON.stringify(item) : item))
          .join(", ") +
        "]"
      );
    }
    // Complex array - use multi-line block style
    obj.forEach((item) => {
      yaml += `\n${spaces}- ${jsonToYaml(item, indent + 1).replace(
        /\n/g,
        `\n${spaces}  `
      )}`;
    });
    return yaml;
  }

  if (typeof obj === "object") {
    const keys = Object.keys(obj);
    if (keys.length === 0) {
      return "{}";
    }
    keys.forEach((key, index) => {
      const value = obj[key];
      const prefix = indent === 0 ? "\n" : index === 0 ? "" : "\n";

      if (
        typeof value === "object" &&
        value !== null &&
        !Array.isArray(value) &&
        Object.keys(value).length > 0
      ) {
        yaml += `${prefix}${spaces}${key}:`;
        const nestedYaml = jsonToYaml(value, indent + 1);
        yaml += nestedYaml.startsWith("\n") ? nestedYaml : `\n${nestedYaml}`;
      } else if (Array.isArray(value)) {
        yaml += `${prefix}${spaces}${key}:`;
        const arrayYaml = jsonToYaml(value, indent + 1);
        yaml += arrayYaml.startsWith("\n") ? arrayYaml : ` ${arrayYaml}`;
      } else {
        yaml += `${prefix}${spaces}${key}: ${jsonToYaml(value, indent)}`;
      }
    });
    return yaml;
  }

  return String(obj);
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { jsonToYaml, yamlString };
}
