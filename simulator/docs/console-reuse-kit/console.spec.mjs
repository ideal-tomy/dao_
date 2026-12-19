import { test, expect } from '@playwright/test';

// 同じテストディレクトリ、同じPC、同じブラウザで参照元と移植先を順に実行する。
const base = process.env.CONSOLE_URL || 'http://localhost:3010';
const ref = process.env.CAPTURE_REFERENCE === 'yes';
if (!['localhost','127.0.0.1','[::1]'].includes(new URL(base).hostname)) throw Error('ローカルのデモを指定してください');
if (!ref && process.argv.some(x=>x.startsWith('--update-snapshots'))) throw Error('移植先で基準画像を更新しないでください');
for (const [width,height] of [[1440,900],[390,844]]) {
  test('防災デモの操作と表示 '+width, async ({ browser }, info) => {
    test.setTimeout(90000);
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,locale:'ja-JP',timezoneId:'Asia/Tokyo',reducedMotion:'reduce'});
    const snap=async label=>{
      await page.evaluate(async()=>{await document.fonts.ready});
      const name=width+'-'+label+'.png';
      if(!ref) {
        const fs=await import('node:fs');
        if(!fs.existsSync(info.snapshotPath(name))) throw Error('参照元の画像がありません。先に基準画像を作成してください');
      }
      await expect.soft(page).toHaveScreenshot(name,{animations:'disabled',caret:'hide',maxDiffPixelRatio:0.005,threshold:0.15,timeout:5000});
    };
    try {
      await page.goto(new URL('/console',base).href);
      const kpi=page.getByRole('region',{name:'指定避難所の判定別件数'}).locator('button[data-kind="usable"]');
      await expect(kpi).toBeVisible();
      await snap('dashboard');
      await kpi.click();
      await expect(kpi).toHaveAttribute('aria-pressed','true');
      const map=page.getByRole('region',{name:'指定避難所の地図'});
      const active=map.locator('button[aria-pressed="true"]');
      await expect(active).toHaveAttribute('data-kind','usable');
      const another=map.locator('button[data-kind="usable"][aria-pressed="false"]').first();
      const name=(await another.getAttribute('aria-label')).split('：')[0];
      await another.click();
      await expect(active).toHaveAttribute('aria-label',vReg(name));
      const link=page.getByRole('link',{name:'施設詳細・点検記録を開く'});
      await link.scrollIntoViewIfNeeded();
      await snap('selected');
      const href=new URL(await link.getAttribute('href'),base);
      expect(href.searchParams.get('view')).toBe('shelter');
      expect(href.searchParams.get('facility')).toBeTruthy();
      await link.click();
      const dialog=page.getByRole('dialog',{name,exact:true});
      await expect(dialog).toBeVisible();
      await snap('detail');
      await page.reload();
      await expect(dialog).toBeVisible();
      await dialog.getByRole('button',{name:'閉じる'}).click();
      await expect(page).toHaveURL(u=>!u.searchParams.has('facility')&&u.searchParams.get('view')==='shelter');
      await expect(dialog).toHaveCount(0);
      await snap('shelter');
      await page.getByRole('button',{name:'平常時',exact:true}).click();
      const chips=page.getByRole('group',{name:'点検期限で絞り込み'});
      const due=chips.getByRole('button',{name:/期限切れ/});
      await due.click();
      await expect(due).toHaveAttribute('aria-pressed','true');
      await expect(page).toHaveURL(u=>u.searchParams.get('due')==='overdue');
      await snap('daily');
      await page.getByLabel('施設名で検索').fill('該当なしテスト000');
      await expect(page.getByRole('button',{name:'絞り込みを解除'})).toBeVisible();
      await snap('empty');
    } finally {await page.close()}
  });
}
function vReg(name){return new RegExp('^'+name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'：')}
