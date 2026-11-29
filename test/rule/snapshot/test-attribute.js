const assert = require('assert');

const { setup } = require('../../fixtures');

const attributeSnapshot = require('../../../rule/snapshot/attribute');

describe('gell.metadata.attribute', function() {
    beforeEach(function() {
        setup(this.deps);
    })

    async function lookupAttribute(name) {
        return attributeSnapshot.api({ params: { name }, deps: this.deps });
    }

    it('returns a param type and its rules by name', async function() {
        const integer$ = await lookupAttribute.call(this, 'integer');

        assert.strictEqual(integer$.name, 'integer');
        assert.strictEqual(integer$.extends, 'number');
        assert.deepStrictEqual(integer$.rules.find(rule$ => rule$.name === 'min'), { name: 'min', type: 'number', default: false, definedBy: 'number' });
        assert.deepStrictEqual(integer$.rules.find(rule$ => rule$.name === 'isInteger'), { name: 'isInteger', default: true, definedBy: 'integer' });
    })

    it('reports an unknown param type as 404', async function() {
        await assert.rejects(lookupAttribute.call(this, 'email'), { status: 404 });
        await assert.rejects(lookupAttribute.call(this, 'constructor'), { status: 404 });
    })
})
