const assert = require('assert');

const { note, setup } = require('../../fixtures');

const typeSnapshot = require('../../../type/snapshot/type');

describe('gell.metadata.type', function() {
    beforeEach(function() {
        setup(this.deps);
    })

    async function lookupType(name) {
        return typeSnapshot.api({ params: { name }, deps: this.deps });
    }

    it('returns TYPE by name', async function() {
        const type$ = await lookupType.call(this, note.TYPE);

        assert.strictEqual(type$.name, note.TYPE);
        assert.deepStrictEqual(type$.extends, ['Base']);
    })

    it('includes own attributes', async function() {
        const type$ = await lookupType.call(this, note.TYPE);

        const title$ = type$.attributes.find(a$ => a$.name === 'title');

        assert.deepStrictEqual(title$, { name: 'title', type: 'string', source: note.TYPE });
    })

    it('includes inherited attributes', async function() {
        const type$ = await lookupType.call(this, note.TYPE);

        const id$ = type$.attributes.find(a$ => a$.name === 'id');

        assert.strictEqual(id$.type, 'uuid');
        assert.strictEqual(id$.source, 'Base');
        assert.strictEqual(id$.computed, true);
    })

    it('own attributes override inherited ones', async function() {
        const type$ = await lookupType.call(this, note.TYPE);

        const types$ = type$.attributes.filter(a$ => a$.name === 'type');

        assert.strictEqual(types$.length, 1);
        assert.strictEqual(types$[0].source, note.TYPE);
        assert.strictEqual(types$[0].default, note.TYPE);
    })

    it('reports unknown TYPE as 404', async function() {
        await assert.rejects(lookupType.call(this, 'UNITTEST#MISSING'), { status: 404 });
    })

    it('keeps description and deprecated', async function() {
        const type$ = await lookupType.call(this, note.TYPE);

        const userName$ = type$.attributes.find(a$ => a$.name === 'userName');

        assert.strictEqual(userName$.deprecated, true);
        assert.strictEqual(userName$.description, 'deprecated in favor of user projection');
    })

    describe('describeModel', function() {
        const base = { name: 'TEST#BASE', attributes: { id: 'uuid' } };

        it('accepts a single (non-array) extends', function() {
            const model$ = typeSnapshot.describeModel({ name: 'TEST#CHILD', extends: base, attributes: {} });

            assert.deepStrictEqual(model$.extends, ['TEST#BASE']);
            assert.deepStrictEqual(model$.attributes, [{ name: 'id', type: 'uuid', source: 'TEST#BASE' }]);
        })

        it('accepts a function spec as computed', function() {
            const model$ = typeSnapshot.describeModel({ name: 'TEST#FN', attributes: { label: function() { return 'x'; } } });

            assert.deepStrictEqual(model$.attributes, [{ name: 'label', computed: true, source: 'TEST#FN' }]);
        })

        it('accepts a derive spec as computed', function() {
            const model$ = typeSnapshot.describeModel({ name: 'TEST#DERIVE', attributes: { label: { type: 'string', derive: () => 'x' } } });

            assert.deepStrictEqual(model$.attributes, [{ name: 'label', type: 'string', computed: true, source: 'TEST#DERIVE' }]);
        })

        it('accepts array attributes', function() {
            const model$ = typeSnapshot.describeModel({ name: 'TEST#ARRAY', attributes: ['label', { name: 'count', type: 'number' }] });

            assert.deepStrictEqual(model$.attributes, [
                { name: 'label', source: 'TEST#ARRAY' },
                { name: 'count', type: 'number', source: 'TEST#ARRAY' },
            ]);
        })
    })
})
