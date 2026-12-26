import assert from 'node:assert/strict';
import { test } from 'node:test';
import projects from './data/projects.json' with { type: 'json' };
import techStack from './data/tech-stack.json' with { type: 'json' };
import { app } from './server.js';

/** Assets-Binding des Workers: kennt nur die Route-Liste und das SPA-Shell. */
const env = {
    ASSETS: {
        fetch: async (input) => {
            const { pathname } = new URL(input instanceof Request ? input.url : input);
            if (pathname === '/routes.json') {
                return Response.json(['/', '/projekte/domjek-portfolio']);
            }
            if (pathname === '/index.html') return new Response('<div id="root"></div>');
            return new Response('Not Found', { status: 404 });
        }
    }
};

const navigate = (path) => app.request(path, { headers: { accept: 'text/html' } }, env);

test('API: Projekte und Tech-Stack mit success, Daten und passendem count', async () => {
    for (const [path, key, data] of [
        ['/api/projects', 'projects', projects],
        ['/api/tech-stack', 'techStack', techStack]
    ]) {
        const res = await app.request(path);
        assert.equal(res.status, 200);
        assert.deepEqual(await res.json(), { success: true, [key]: data, count: data.length });
    }
});

test('Seiten: bekannte Projektseite 200, Projekt ohne Slug 404 und noindex', async () => {
    const known = await navigate('/projekte/domjek-portfolio');
    assert.equal(known.status, 200);
    assert.equal(known.headers.get('x-robots-tag'), null);

    const unknown = await navigate('/projekte/Raumbuchung');
    assert.equal(unknown.status, 404);
    assert.equal(unknown.headers.get('x-robots-tag'), 'noindex, nofollow');
});
