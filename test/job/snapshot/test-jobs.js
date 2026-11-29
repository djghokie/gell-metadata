const assert = require('assert');

const { setup } = require('../../fixtures');

const jobsSnapshot = require('../../../job/snapshot/jobs');

describe('gell.metadata.jobs', function() {
    beforeEach(function() {
        setup(this.deps);
    })

    it('returns registered jobs', async function() {
        const jobs$ = await jobsSnapshot.api({ params: {}, deps: this.deps });

        const report$ = jobs$.find(job$ => job$.name === 'unittest.report');

        assert(report$, 'missing unittest.report');
        assert.strictEqual(report$.description, 'reports fixture items');
    })

    it('returns only name and description', async function() {
        const jobs$ = await jobsSnapshot.api({ params: {}, deps: this.deps });

        jobs$.forEach(job$ => assert.deepStrictEqual(Object.keys(job$), ['name', 'description']));
    })

    it('sorts by name', async function() {
        const jobs$ = await jobsSnapshot.api({ params: {}, deps: this.deps });

        const names = jobs$.map(job$ => job$.name);

        assert.deepStrictEqual(names, [...names].sort());
    })
})
