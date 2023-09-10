import proxyList from "../proxyList.js";

export const getRandomProxy = () => {
  return proxyList[Math.floor(Math.random() * proxyList.length)];
};

export const asyncTimeout = (ms) => {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
};
