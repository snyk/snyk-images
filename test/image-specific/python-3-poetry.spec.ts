import * as fs from 'fs';
import * as path from 'path';
import { runContainer } from '../runContainer';

jest.setTimeout(1000 * 90);

// The entrypoint runs `poetry install` in the bind-mounted fixture, which writes a lockfile that would make later runs skip it.
const generatedLockfile = path.resolve(
  __dirname,
  '../fixtures/python-3-pyproject-toml/poetry.lock',
);
const removeGeneratedLockfile = () =>
  fs.rmSync(generatedLockfile, { force: true });

beforeAll(removeGeneratedLockfile);
afterEach(removeGeneratedLockfile);

it('can do `snyk test` on a poetry project', async () => {
  const imageName = 'python-3.8';
  const { stdout, stderr } = await runContainer(
    imageName,
    'snyk test',
    './fixtures/python-3-pyproject-toml',
  );

  expect(stdout).toContain('/app');
  expect(stdout).toContain('poetry-fixtures-project');
  expect(stdout).toContain('Regular Expression Denial of Service (ReDoS)');
  expect(stdout).toContain('SNYK-PYTHON-JINJA2-1012994');
  expect(stderr).toContain(
    'Skipping virtualenv creation, as specified in config file.\n',
  );
});

it('can do `snyk test` on a poetry project with lockfile', async () => {
  const imageName = 'python-3.8';
  const { stdout, stderr } = await runContainer(
    imageName,
    'snyk test',
    './fixtures/python-3-poetry-lock',
  );

  expect(stdout).toContain('/app');
  expect(stdout).toContain('poetry-fixtures-project');
  expect(stdout).toContain('Regular Expression Denial of Service (ReDoS)');
  expect(stdout).toContain('SNYK-PYTHON-JINJA2-1012994');
  expect(stderr).toBe('');
});
