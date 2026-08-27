import React, { useEffect } from 'react';
import copyFn from 'copy-to-clipboard';
import { Files } from 'lucide-react';
import { Tooltip } from 'antd';
import cn from 'classnames';
import { useTranslation } from 'react-i18next';

// The syntax highlighter and its grammars only matter where a code sample
// renders, so they are loaded on demand instead of shipping with the
// document on every page.
let prismPromise: Promise<typeof import('prismjs')> | undefined;

async function loadPrism() {
  prismPromise ??= (async () => {
    const prism = await import('prismjs');
    const Prism = prism.default || prism;
    // Grammar components attach to the global Prism instance.
    (window as any).Prism = Prism;
    await import('prismjs/components/prism-javascript');
    await Promise.all([
      import('prismjs/components/prism-bash'),
      import('prismjs/components/prism-jsx'),
      import('prismjs/components/prism-typescript'),
      import('prismjs/components/prism-kotlin'),
      import('prismjs/components/prism-swift'),
    ]);
    return Prism;
  })();
  return prismPromise;
}

interface Props {
  code?: string;
  extra?: string;
  language?: string;
  copy?: boolean;
  width?: string | number;
  height?: string | number;
}

export default function CodeBlock({
  code = '',
  extra = '',
  language = 'javascript',
  copy = false,
  width = undefined,
  height = undefined,
}: Props) {
  const { t } = useTranslation();
  useEffect(() => {
    let cancelled = false;
    void loadPrism().then((Prism) => {
      if (!cancelled) {
        setTimeout(() => Prism.highlightAll(), 0);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [code, language]);

  return (
    <div className={'relative'}>
      {extra || copy ? (
        <div className={'w-full flex items-center justify-between mb-2'}>
          {extra && <div className="text-sm text-disabled-text">{extra}</div>}
          {copy && (
            <div className="cursor-pointer" onClick={() => copyFn(code)}>
              <Tooltip title={t('Copy code')} placement={'bottomLeft'}>
                <Files size={14} />
              </Tooltip>
            </div>
          )}
        </div>
      ) : null}
      <pre
        className={cn(
          'rounded-lg relative',
          width ? 'overflow-x-auto' : '',
          height ? 'overflow-y-auto' : '',
        )}
        style={{ maxWidth: width, maxHeight: height }}
      >
        <code className={`language-${language}`}>{code}</code>
      </pre>
    </div>
  );
}
