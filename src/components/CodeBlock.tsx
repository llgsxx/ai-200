import hljs from 'highlight.js/lib/core';
import bash from 'highlight.js/lib/languages/bash';
import csharp from 'highlight.js/lib/languages/csharp';
import json from 'highlight.js/lib/languages/json';
import python from 'highlight.js/lib/languages/python';
import sql from 'highlight.js/lib/languages/sql';
import yaml from 'highlight.js/lib/languages/yaml';
import 'highlight.js/styles/github-dark.css';
import { useMemo } from 'react';

hljs.registerLanguage('bash', bash);
hljs.registerLanguage('csharp', csharp);
hljs.registerLanguage('json', json);
hljs.registerLanguage('python', python);
hljs.registerLanguage('sql', sql);
hljs.registerLanguage('yaml', yaml);
hljs.registerAliases(['cs', 'c#'], { languageName: 'csharp' });
hljs.registerAliases(['sh', 'shell', 'azurecli', 'azcli'], { languageName: 'bash' });
hljs.registerAliases(['py'], { languageName: 'python' });
hljs.registerAliases(['yml'], { languageName: 'yaml' });

const LANG_LABEL: Record<string, string> = {
  python: 'Python',
  csharp: 'C#',
  bash: 'Bash / Azure CLI',
  sql: 'SQL',
  yaml: 'YAML',
  json: 'JSON',
  kql: 'KQL',
};

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function CodeBlock({ source, lang }: { source: string; lang?: string }) {
  const html = useMemo(() => {
    if (lang && hljs.getLanguage(lang)) return hljs.highlight(source, { language: lang }).value;
    // highlight.js has no KQL grammar (and core build has no 'plaintext'); escape and show as plain text.
    return escapeHtml(source);
  }, [source, lang]);

  return (
    <div className="overflow-hidden rounded-lg border border-slate-800 bg-[#0d1117]">
      {lang && (
        <div className="border-b border-slate-800 px-4 py-1.5 text-xs text-slate-400">{LANG_LABEL[lang] ?? lang}</div>
      )}
      <pre className="overflow-x-auto p-4 text-sm leading-relaxed">
        <code className="hljs font-mono" style={{ background: 'transparent', padding: 0 }} dangerouslySetInnerHTML={{ __html: html }} />
      </pre>
    </div>
  );
}
