import { expect, type Page } from '@playwright/test';
import { expectNoPageOverflow } from '@/helpers/ui/uiChecks';

type SemanticRole = 'button' | 'heading' | 'link' | 'list' | 'navigation';
type ElementCheck = readonly [string, string, string?];
export type PageCheck = readonly [string, string, readonly ElementCheck[]];

export class SitePage {
  readonly #main;
  readonly #reviewList;
  readonly #emptyReviews;
  readonly #invitation;

  constructor(private readonly page: Page) {
    this.#main = page.getByRole('main');
    this.#reviewList = page.getByRole('list', {
      name: 'Опубліковані відгуки',
      exact: true,
    });
    this.#emptyReviews = page.getByText('Опублікованих відгуків поки немає.', {
      exact: true,
    });
    this.#invitation = page.getByLabel('Посилання для клієнта', {
      exact: true,
    });
  }

  async allowReadsOnly() {
    await this.page.route('**/*', (route) =>
      ['GET', 'HEAD', 'OPTIONS'].includes(route.request().method())
        ? route.continue()
        : route.abort(),
    );
  }

  async expectPage([path, title, elements]: PageCheck, landing = path) {
    const response = await this.page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(this.page).toHaveURL(
      (url) => url.pathname === landing && !url.search,
    );
    await expect(
      this.#main.getByRole('heading', { name: title, level: 1, exact: true }),
    ).toBeVisible();

    for (const [kind, name, href] of elements) {
      const locator = this.element(kind, name).first();
      await expect(locator, `${path} · ${name}`).toBeVisible();
      if (href)
        await expect(locator).toHaveAttribute(
          'href',
          kind === 'link-pattern' ? new RegExp(href) : href,
        );
    }

    await expectNoPageOverflow(this.page);
  }

  async expectReviews() {
    if (await this.#reviewList.count()) {
      const first = this.#reviewList.getByRole('listitem').first();
      await expect(first.getByRole('blockquote')).not.toHaveText(/^\s*$/);
      await expect(first.getByText(/^[1-5] з 5$/)).toHaveCount(1);
    } else {
      await expect(this.#emptyReviews).toBeVisible();
    }
  }

  async invitationPath() {
    const url = new URL(await this.#invitation.inputValue());
    expect(url.origin).toBe(new URL(this.page.url()).origin);
    expect(url.pathname).toMatch(/^\/review\/[\w-]+$/);
    return url.pathname;
  }

  private element(kind: string, name: string) {
    if (kind === 'button-prefix')
      return this.#main.getByRole('button', { name: new RegExp(`^${name} `) });
    if (kind === 'testid') return this.page.getByTestId(name);
    if (kind === 'label') return this.#main.getByLabel(name, { exact: true });
    if (kind === 'text') return this.#main.getByText(name, { exact: true });
    const scope = kind === 'navigation' ? this.page : this.#main;
    return scope.getByRole(
      kind === 'link-pattern' ? 'link' : (kind as SemanticRole),
      { name, exact: true },
    );
  }
}
