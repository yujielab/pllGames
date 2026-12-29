// Sockets through the proxy of the computer (HTTPS_PROXY), for a look at the server that is out there. Without a proxy they go straight.
import { request } from "node:http";
import { connect, type TLSSocket } from "node:tls";
import type { ClientOptions } from "ws";

type Done = (error: Error | null, socket?: TLSSocket) => void;

export function way(url: string): ClientOptions {
  const proxy = process.env.HTTPS_PROXY ?? process.env.https_proxy;
  if (!proxy || !url.startsWith("wss:")) return {};
  const { hostname, port } = new URL(proxy), host = new URL(url).hostname, there = `${host}:${new URL(url).port || 443}`;
  const open = (_: unknown, done: Done) => {
    const ask = request({ hostname, port, method: "CONNECT", path: there, headers: { Host: there } });
    ask.on("connect", (answer, socket) => { if (answer.statusCode === 200) done(null, connect({ socket, servername: host })); else { socket.destroy(); done(new Error(`the proxy says ${answer.statusCode}`)); } });
    ask.on("error", (e) => done(e)).end();
  };
  return { createConnection: open } as unknown as ClientOptions;
}
