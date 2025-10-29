import React from "react";

const CodeBlock = ({ code, language = "javascript", title = "" }) => {
  // Simple syntax highlighting using CSS classes
  const highlightSyntax = (code, lang) => {
    // Basic syntax highlighting for common languages
    let highlightedCode = code;
    
    if (lang === 'javascript' || lang === 'jsx' || lang === 'typescript' || lang === 'tsx') {
      // Highlight keywords
      highlightedCode = highlightedCode
        .replace(/\b(function|const|let|var|if|else|for|while|return|class|import|export|from|default|async|await|try|catch|throw|new|this|super)\b/g, '<span class="keyword">$1</span>')
        .replace(/\b(true|false|null|undefined)\b/g, '<span class="boolean">$1</span>')
        .replace(/('[^']*'|"[^"]*")/g, '<span class="string">$1</span>')
        .replace(/(\/\/.*$)/gm, '<span class="comment">$1</span>')
        .replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="comment">$1</span>');
    } else if (lang === 'python') {
      highlightedCode = highlightedCode
        .replace(/\b(def|class|if|elif|else|for|while|return|import|from|as|try|except|finally|with|lambda|yield|pass|break|continue|global|nonlocal)\b/g, '<span class="keyword">$1</span>')
        .replace(/\b(True|False|None)\b/g, '<span class="boolean">$1</span>')
        .replace(/('[^']*'|"[^"]*")/g, '<span class="string">$1</span>')
        .replace(/(#.*$)/gm, '<span class="comment">$1</span>');
    } else if (lang === 'html' || lang === 'xml') {
      highlightedCode = highlightedCode
        .replace(/(<\/?[^>]+>)/g, '<span class="tag">$1</span>')
        .replace(/(<!--[\s\S]*?-->)/g, '<span class="comment">$1</span>')
        .replace(/(\w+="[^"]*")/g, '<span class="attribute">$1</span>');
    } else if (lang === 'css') {
      highlightedCode = highlightedCode
        .replace(/([a-zA-Z-]+)(\s*:\s*)/g, '<span class="property">$1</span>$2')
        .replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="comment">$1</span>')
        .replace(/('[^']*'|"[^"]*")/g, '<span class="string">$1</span>')
        .replace(/(\d+px|\d+rem|\d+em|\d+%)/g, '<span class="number">$1</span>');
    }
    
    return highlightedCode;
  };

  return (
    <div className="code-block">
      {title && <div className="code-header">{title}</div>}
      <div className="code-content">
        <pre className={`language-${language}`}>
          <code
            dangerouslySetInnerHTML={{
              __html: highlightSyntax(code, language)
            }}
          />
        </pre>
      </div>
    </div>
  );
};

export default CodeBlock;