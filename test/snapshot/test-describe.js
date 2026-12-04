const assert = require('assert');

const { Registry } = require('gell-registry');

const { describeEvent } = require('../../describe');

const describeSnapshot = require('../../snapshot/describe');

describe('gell.registry.describe', function() {
    let registry_;

    beforeEach(function() {
        registry_ = new Registry();
        registry_.register({
            name: 'unittest.one',
            description: 'the one',
            parameters: { type: 'string', limit: { type: 'number', optional: true } },
            filter: () => [],
        });
    })

    it('describes the named entry of the context registry', async function() {
        const entry$ = await describeSnapshot.effect({ params: { name: 'unittest.one' }, context: { registry_ }, deps: this.deps });

        assert.deepStrictEqual(entry$, {
            name: 'unittest.one',
            description: 'the one',
            parameters: [
                { name: 'type', type: 'string', optional: false },
                { name: 'limit', type: 'number', optional: true },
            ],
        });
    })

    it('returns undefined for a name the registry does not have', async function() {
        assert.strictEqual(await describeSnapshot.effect({ params: { name: 'unittest.missing' }, context: { registry_ }, deps: this.deps }), undefined);
    })

    it('requires a registry and a name', async function() {
        await assert.rejects(describeSnapshot.effect({ params: { name: 'unittest.one' }, deps: this.deps }), /registry_ is required/);
        await assert.rejects(describeSnapshot.effect({ params: {}, context: { registry_ }, deps: this.deps }), /name is required/);
    })

    it('describes the entry with the context describe function', async function() {
        const events_ = new Registry(m => m.__metadata.name);
        const event = { __metadata: { name: 'unittest.event', triggers: { action: {} } }, action() {} };

        events_.register(event);

        const entry$ = await describeSnapshot.effect({ params: { name: 'unittest.event' }, context: { registry_: events_, describe: describeEvent }, deps: this.deps });

        assert.deepStrictEqual(entry$, describeEvent(event));
    })
})
