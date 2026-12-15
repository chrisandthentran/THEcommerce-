// Copy only the permitted keys from a request; preventing unintentional data leaks
const pick = (source = {}, keys = []) =>
  keys.reduce((out, key) => {
    if (source[key] !== undefined) out[key] = source[key];
    return out;
  }, {});

export default pick;
