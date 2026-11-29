const assert = require('assert');

const { setup } = require('../../fixtures');

const actionSnapshot = require('../../../event/snapshot/action');

describe('gell.metadata.action', function() {
    beforeEach(function() {
        setup(this.deps);
    })

    async function lookupAction(name) {
        return actionSnapshot.api({ params: { name }, deps: this.deps });
    }

    it('returns action metadata by name', async function() {
        const action$ = await lookupAction.call(this, 'unittest.note.create');

        assert.strictEqual(action$.name, 'unittest.note.create');
        assert.strictEqual(action$.description, 'creates a NOTE');
        assert.deepStrictEqual(action$.triggers.action, { params: { title: { name: 'title', type: 'string' } }, transaction: 'NEW' });
    })

    it('reports a snapshot name as 404', async function() {
        await assert.rejects(lookupAction.call(this, 'unittest.notes.all'), { status: 404 });
    })

    it('reports unknown action as 404', async function() {
        await assert.rejects(lookupAction.call(this, 'unittest.note.missing'), { status: 404 });
    })
})
