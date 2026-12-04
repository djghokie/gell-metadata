const assert = require('assert');

const { normalizeParameters, describeDefinition, describeEvent, describeType } = require('../describe');

describe('describe', function() {

    describe('normalizeParameters', function() {
        it('normalizes a type name', function() {
            assert.deepStrictEqual(normalizeParameters({ parentId: 'uuid' }), [{ name: 'parentId', type: 'uuid', optional: false }]);
        })

        it('normalizes a spec object', function() {
            assert.deepStrictEqual(normalizeParameters({ type: { type: 'string', optional: true } }), [{ name: 'type', type: 'string', optional: true }]);
        })

        it('defaults optional to false', function() {
            assert.deepStrictEqual(normalizeParameters({ count: { type: 'number' } }), [{ name: 'count', type: 'number', optional: false }]);
        })

        it('keeps declaration order', function() {
            assert.deepStrictEqual(normalizeParameters({ b: 'string', a: 'string' }).map(p => p.name), ['b', 'a']);
        })

        it('returns an empty array for missing parameters', function() {
            assert.deepStrictEqual(normalizeParameters(), []);
            assert.deepStrictEqual(normalizeParameters(null), []);
        })

        it('does not copy other spec attributes', function() {
            assert.deepStrictEqual(normalizeParameters({ m: { type: 'string', maxLength: 10 } }), [{ name: 'm', type: 'string', optional: false }]);
        })
    })

    describe('describeDefinition', function() {
        it('returns undefined for no definition', function() {
            assert.strictEqual(describeDefinition(undefined), undefined);
        })

        it('returns plain-object metadata without functions', function() {
            const def = {
                name: 'unittest.one',
                description: '"unittest.one" definition',
                parameters: {},
                modify: () => {},
                filter: () => {},
            };

            assert.deepStrictEqual(describeDefinition(def), {
                name: 'unittest.one',
                description: '"unittest.one" definition',
                parameters: [],
            });
        })

        it('defaults parameters when the definition has none', function() {
            assert.deepStrictEqual(describeDefinition({ name: 'unittest.bare' }), {
                name: 'unittest.bare',
                description: undefined,
                parameters: [],
            });
        })

        it('normalizes string and object parameters', function() {
            const { parameters } = describeDefinition({
                name: 'unittest.params',
                parameters: {
                    id: 'string',
                    status: { type: 'string', optional: true },
                    limit: { type: 'number' },
                }
            });

            assert.deepStrictEqual(parameters, [
                { name: 'id', type: 'string', optional: false },
                { name: 'status', type: 'string', optional: true },
                { name: 'limit', type: 'number', optional: false },
            ]);
        })
    })

    describe('describeEvent', function() {
        let MODULE;

        beforeEach(function() {
            MODULE = {
                __metadata: {
                    name: 'session.update',
                    description: 'updates a session',
                    triggers: {
                        action: {
                            params: { attr: 'string', count: { type: 'number', optional: true } },
                            context: { session$: 'complex' },
                            roles: ['admin'],
                        },
                        effect: {}
                    }
                },

                action: () => {},
                effect: () => {}
            };
        })

        it('describes name, description and triggers', function() {
            assert.deepStrictEqual(describeEvent(MODULE), {
                name: 'session.update',
                description: 'updates a session',
                triggers: {
                    action: {
                        params: [{ name: 'attr', type: 'string', optional: false }, { name: 'count', type: 'number', optional: true }],
                        context: [{ name: 'session$', type: 'complex', optional: false }],
                        roles: ['admin'],
                    },
                    effect: { params: [], context: [] }
                }
            });
        })

        it('describes a module without triggers', function() {
            delete MODULE.__metadata.triggers;

            assert.deepStrictEqual(describeEvent(MODULE).triggers, {});
        })

        it('does not share data with the declaration', function() {
            describeEvent(MODULE).triggers.action.roles.push('driver');

            assert.deepStrictEqual(MODULE.__metadata.triggers.action.roles, ['admin']);
        })
    })

    describe('describeType', function() {
        let SESSION;

        beforeEach(function() {
            SESSION = {
                TYPE: 'GELL#SESSION',
                model: { name: 'gell.session', attributes: { type: 'string', parentId: 'uuid' } }
            };
        })

        it('describes map attributes', function() {
            assert.deepStrictEqual(describeType(SESSION), { name: 'gell.session', type: 'GELL#SESSION', attributes: ['type', 'parentId'] });
        })

        it('describes array attributes', function() {
            SESSION.model.attributes = [{ name: 'type' }, { name: 'parentId' }];

            assert.deepStrictEqual(describeType(SESSION).attributes, ['type', 'parentId']);
        })

        it('describes a model without attributes', function() {
            delete SESSION.model.attributes;

            assert.deepStrictEqual(describeType(SESSION).attributes, []);
        })
    })
})
