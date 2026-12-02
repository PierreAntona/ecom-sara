import { makeRouteHandler } from "@keystatic/next/route-handler";
import config from "../../../../../keystatic.config";
import { isKeystaticEnabled } from "@/lib/keystatic-access";

const handler = makeRouteHandler({ config });
const notFound = () => new Response("Not Found", { status: 404 });

export const GET = (request: Request) => (isKeystaticEnabled() ? handler.GET(request) : notFound());
export const POST = (request: Request) => (isKeystaticEnabled() ? handler.POST(request) : notFound());
