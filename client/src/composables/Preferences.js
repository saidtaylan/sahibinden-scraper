const deleteIndex = async () => {
  const data = await axios.get(
    `http://localhost:3000/delete-index/${
      document.getElementById("indexToDelete").value
    }`
  );
  console.log("data", data);
};

const setCookies = async (jsonCookies) => {
  const resp = await axios.post(`${serverURL}/set-cookies`, {
    cookies: jsonCookies,
  });
  console.log("resp.data", resp.data);
  return;
};
