import axios from "axios";
import config from "../config";

const API = axios.create({
  baseURL: config.API_BASE_URL,
  withCredentials: true
});

export const loginApi = (data) => {
  return API.post("/auth/login", data);
};
