/**
 * First-visit intro. It is driven by CSS alone (html.intro is set in index.html), so it starts
 * with the first paint and always finishes, even if the app is slow to load.
 */
export function Preloader() {
  return (
    <div className="preloader" aria-hidden="true">
      <div className="preloader-half preloader-sand">
        <span>Showrav</span>
      </div>
      <div className="preloader-half preloader-forest">
        <span>Deb</span>
      </div>
      <div className="preloader-count" />
    </div>
  )
}
