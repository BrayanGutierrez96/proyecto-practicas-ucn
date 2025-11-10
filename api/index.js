import createApp from "../src/app.js";

let _app;

export default async function handler(req, res) {
  if (!_app) _app = await createApp();
  _app(req, res);
}
