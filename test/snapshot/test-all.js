const assert = require('assert');

const { Registry } = require('gell-registry');

const { describeEvent } = require('../../describe');

const all = require('../../snapshot/all');

describe('gell.registry.all', function() {
    let registry_;

    beforeEach(function() {
        registry_ = new Registry();
        registry_.register({ name: 'unittest.b', description: 'second', parameters: { type: 'string' } });
        registry_.register({ name: 'unittest.a', parameters: { limit: { type: 'number', optional: true } } });

        this.deps.define('store', {});
    })

    it('describes every entry of the context registry, sorted by name', async function() {
        const entries$ = await all.effect({ context: { registry_ }, deps: this.deps });

        assert.deepStrictEqual(entries$, [
            { name: 'unittest.a', description: undefined, parameters: [{ name: 'limit', type: 'number', optional: true }] },
            { name: 'unittest.b', description: 'second', parameters: [{ name: 'type', type: 'string', optional: false }] },
        ]);
    })

    it('describes an empty registry as an empty list', async function() {
        assert.deepStrictEqual(await all.effect({ context: { registry_: new Registry() }, deps: this.deps }), []);
    })

    it('describes entries with the context describe function', async function() {
        const events_ = new Registry(m => m.__metadata.name);
        const event = { __metadata: { name: 'unittest.event', triggers: { action: { params: { id: 'uuid' } } } }, action() {} };

        events_.register(event);

        const entries$ = await all.effect({ context: { registry_: events_, describe: describeEvent }, deps: this.deps });

        assert.deepStrictEqual(entries$, [describeEvent(event)]);
    })
})
