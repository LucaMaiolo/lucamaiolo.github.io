// A HUD panel. Give it a `title` and it becomes a Windows 98 style window: a title bar you can drag it by
// (wired in lib/lmos.js), a minimise button that folds the body away, and a close button that hides it until reload.
export default function Panel({ as: Tag = 'div', className = '', marked = false, title, children, ...rest }) {
  const cls = `panel ${marked ? 'marked' : ''} ${title ? 'win' : ''} ${className}`.replace(/\s+/g, ' ').trim();
  if (!title) return <Tag className={cls} {...rest}>{children}</Tag>;
  return (
    <Tag className={cls} {...rest}>
      <div className="win-title">
        <span className="win-name">{title}</span>
        <span className="win-btns">
          <button type="button" className="win-btn" data-win-min="" aria-label={`Minimise ${title}`} aria-expanded="true"><i className="g-min" aria-hidden="true" /></button>
          <button type="button" className="win-btn" data-win-close="" aria-label={`Close ${title}`}><i className="g-close" aria-hidden="true" /></button>
        </span>
      </div>
      <div className="win-body">{children}</div>
    </Tag>
  );
}
