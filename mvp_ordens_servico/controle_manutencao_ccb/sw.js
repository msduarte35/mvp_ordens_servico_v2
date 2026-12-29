const CACHE_NAME = "ccb-manutencao-v7";
const APP_FILES = [
    "./",
    "./index.html",
    "./igreja.html",
    "./login.html",
    "./style.css",
    "./script.js",
    "./login.js",
    "./manifest.webmanifest",
    "./icon-192.png",
    "./icon-512.png",
    "./icon.svg",
    "./logo-ccb-ata.png"
];

self.addEventListener("install", evento => {
    evento.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(APP_FILES))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener("activate", evento => {
    evento.waitUntil(
        caches.keys()
            .then(chaves => Promise.all(
                chaves
                    .filter(chave => chave !== CACHE_NAME)
                    .map(chave => caches.delete(chave))
            ))
            .then(() => self.clients.claim())
    );
});

self.addEventListener("fetch", evento => {
    const requisicao = evento.request;

    if (requisicao.method !== "GET") return;

    if (new URL(requisicao.url).pathname.startsWith("/api/")) return;

    if (requisicao.mode === "navigate") {
        evento.respondWith(
            fetch(requisicao)
                .then(resposta => {
                    const copia = resposta.clone();
                    caches.open(CACHE_NAME).then(cache => cache.put(requisicao, copia));
                    return resposta;
                })
                .catch(async () => {
                    const cache = await caches.open(CACHE_NAME);
                    const pagina = new URL(requisicao.url).pathname.endsWith("/igreja.html")
                        ? "./igreja.html"
                        : "./index.html";

                    return await cache.match(requisicao)
                        || await cache.match(pagina)
                        || Response.error();
                })
        );
        return;
    }

    evento.respondWith(
        caches.match(requisicao)
            .then(respostaCache => respostaCache || fetch(requisicao)
                .then(resposta => {
                    const copia = resposta.clone();
                    caches.open(CACHE_NAME).then(cache => cache.put(requisicao, copia));
                    return resposta;
                }))
    );
});
