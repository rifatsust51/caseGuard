import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import importPlugin from 'eslint-plugin-import'


const modules = ['tenants', 'users', 'auth', 'cases', 'documents', 'audit'];

const mod = (m) => `./src/modules/${m}`;


const crossModuleZones = modules.flatMap((target) => modules
    .filter((from) => from !== target)
    .map((from) => ({
        target: mod(target),
        from: mod(from),
        except: ['./index.ts'],
        message: `Import "${from}" only through its index.ts `,
    }))
);

const entryZones = modules.flatMap((m) => [
    {
        target: ['./src/app.module.ts', './src/main.ts'],
        from: mod(m),
        except: ['./index.ts'],
        message: `Import "${m}" only through its index.ts`,
    }, {
        target: ['./src/common', './src/config'],
        from: mod(m),
        message: 'common/ and config/ must not depend on modules ',
    },
]);



const layerZones = modules.flatMap((m) => [
    {
        target: `${mod(m)}/domain`,
        from: [
            `${mod(m)}/application`,
            `${mod(m)}/infrastructure`,
            `${mod(m)}/api`
        ],
        message: 'domain must not depend on outer layers',
    },
    {
        target: `${mod(m)}/application`,
        from: [
            `${mod(m)}/infrastructure`,
            `${mod(m)}/api`
        ],
        message: 'application must not depend on infrastructure or api',
    },
])


const noExpress = {
    group: [
        'express',
        'express/*',
        '@nestjs/platform-express',
        '@fastify/express',
        '@fastify/middie'
    ],
    message: 'Express is banned. Fastify only.',
};


export default tseslint.config(
    { ignores: ['dist', 'node_modules'] },
    js.configs.recommended,
    ...tseslint.configs.recommended, {
    files: ['src/**/*.ts'],
    plugins: { import: importPlugin },
    settings: {
        'import/resolver': {
            typescript: {
                project: `${import.meta.dirname}/tsconfig.json`
            }
        }
    },

    rules: {
        'import/no-restricted-paths': [
            'error',
            {
                basePath: import.meta.dirname,
                zones: [
                    ...crossModuleZones,
                    ...entryZones,
                    ...layerZones
                ]
            }
        ],
        'no-restricted-imports': [
            'error',
            { patterns: [noExpress] }
        ]
    },

    files: ['src/modules/*/domain/**/*.ts'],
    rules: {
        'no-restricted-imports': [
            'error',
            {
                patterns: [
                    noExpress,
                    {
                        group: [
                            '@nestjs/*',
                            '@prisma/client',
                            'fastify'
                        ],
                        message: 'domain must stay pure'
                    }
                ]
            }
        ]
    }

}

);
