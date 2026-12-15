import { mount } from "svelte";
import "@picocss/pico/css/pico.blue.min.css";
import "./app.css";
import App from "./App.svelte";

mount(App, {
  target: document.getElementById("app"),
});
