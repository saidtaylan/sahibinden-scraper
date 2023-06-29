export const parseCookies = (cookieArray) => {
  let cookie = "";
  cookieArray.forEach((c) => {
    cookie += `${c.name}=${c.value}; `;
  });
  return cookie;
};
