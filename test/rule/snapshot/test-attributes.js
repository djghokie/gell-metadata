const assert = require('assert');

const { setup } = require('../../fixtures');

const attributesSnapshot = require('../../../rule/snapshot/attributes');

describe('gell.metadata.attributes', function() {
    beforeEach(function() {
        setup(this.deps);
    })

    it('returns the param types, sorted by name', async function() {
        const attributes$ = await attributesSnapshot.api({ params: {}, deps: this.deps });

        assert.deepStrictEqual(attributes$.map(type$ => type$.name), ['any', 'array', 'boolean', 'integer', 'number', 'object', 'state', 'string', 'timestamp', 'uuid']);
    })

    it('describes a type and its rules as data', async function() {
        const attributes$ = await attributesSnapshot.api({ params: {}, deps: this.deps });
        const string$ = attributes$.find(type$ => type$.name === 'string');

        assert.deepStrictEqual(string$, JSON.parse(JSON.stringify(string$)));
        assert.strictEqual(string$.allowBlank, false);
        assert.strictEqual(string$.coerce, false);
        assert.deepStrictEqual(string$.default, ['isString']);
        assert.deepStrictEqual(string$.rules.find(rule$ => rule$.name === 'isString'), { name: 'isString', default: true, definedBy: 'string' });
        assert.deepStrictEqual(string$.rules.find(rule$ => rule$.name === 'minLength'), { name: 'minLength', type: 'number', default: false, definedBy: 'string' });
    })

    it('names the type each inherited rule is defined by', async function() {
        const attributes$ = await attributesSnapshot.api({ params: {}, deps: this.deps });
        const integer$ = attributes$.find(type$ => type$.name === 'integer');
        const rule = name => integer$.rules.find(rule$ => rule$.name === name);

        assert.strictEqual(integer$.extends, 'number');
        assert.strictEqual(integer$.allowBlank, true);
        assert.strictEqual(integer$.coerce, true);
        assert.deepStrictEqual(integer$.default, ['isNumber', 'isInteger']);
        assert.strictEqual(rule('isNumber').definedBy, 'number');
        assert.strictEqual(rule('min').definedBy, 'number');
        assert.strictEqual(rule('isInteger').definedBy, 'integer');
        assert.strictEqual(rule('positive').definedBy, 'integer');
    })
})
