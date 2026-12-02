import { expect } from 'chai';

import {
  createElementTemplateChangelogPlayground,
  isPlaygroundEnabled,
  isStartOnly,
  shouldKeepPlayground
} from '../TestHelper.js';

describe('element-template-changelog playground', function() {
  let playground;

  before(function() {
    if (!isPlaygroundEnabled('element-template-changelog')) {
      this.skip();
    }
  });

  afterEach(function() {
    if (!shouldKeepPlayground()) {
      playground.destroy();
    }
  });

  it('should theme the update changelog', async function() {
    playground = await createElementTemplateChangelogPlayground(this, 'element-template-changelog-update', 'UpdateTask_1');

    reviewChanges(playground);
  });


  it('should theme the migration changelog', async function() {
    playground = await createElementTemplateChangelogPlayground(this, 'element-template-changelog-migration', 'MigrationTask_1');

    reviewChanges(playground);
  });
});


/**
 * Open the changelog via _Review changes_, verify the C4 adapter applies, and
 * close it.
 *
 * Started on its own, the playground leaves _Review changes_ to be clicked: an
 * open modal leaves every other scenario inert.
 */
function reviewChanges(playground) {
  if (isStartOnly('element-template-changelog')) {
    return;
  }

  // when
  const changelog = playground.setup['review-changes']();

  // then
  expect(changelog).to.exist;

  const style = getComputedStyle(changelog);
  const footer = getComputedStyle(changelog.querySelector('.element-template-changelog-actions'));
  const action = getComputedStyle(changelog.querySelector('.element-template-changelog-action'));

  // the design system's Dialog
  expect(style.fontFamily).to.equal(resolved(changelog, 'fontFamily', 'var(--font-sans)'));
  expect(style.width).to.equal('600px');
  expect(style.borderTopLeftRadius).to.equal('12px');

  // the design system's DialogFooter
  expect(footer.backgroundColor).to.equal(resolved(changelog, 'color', 'var(--neutral-background-medium)'));

  // the design system's Button
  expect(action.height).to.equal('36px');
  expect(action.borderTopLeftRadius).to.equal('8px');

  changelog.querySelector('.element-template-changelog-action').click();
}


/**
 * Resolve a value the way the browser computes it, which differs in
 * serialization between browsers.
 */
function resolved(parent, property, value) {
  const probe = document.createElement('span');

  probe.style[property] = value;

  parent.appendChild(probe);

  const result = getComputedStyle(probe)[property];

  probe.remove();

  return result;
}
