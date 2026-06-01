import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000"
});

export const searchFood = (query) =>
  API.get(`/api/food?q=${query}`);