type LogoProps = {
  showTagline?: boolean;
  iconOnly?: boolean;
  className?: string;
};

function Logo({
  showTagline = true,
  iconOnly = false,
  className = '',
}: LogoProps) {
  return (
    <div className={`mawaqit-logo ${className}`}>
      <svg
        className="mawaqit-logo-icon"
        viewBox="0 0 64 64"
        role="img"
        aria-label="Mawaqit TV"
      >
        <rect x="2" y="2" width="60" height="60" rx="15" fill="#D6B46A" />
        <path
          d="M13 46V18H21L32 33L43 18H51V46H43V30L32 44L21 30V46H13Z"
          fill="#101D32"
        />
      </svg>

      {!iconOnly && (
        <div className="mawaqit-logo-text">
          <strong>MAWAQIT TV</strong>
          {showTagline && <span>SMART DIGITAL DISPLAY</span>}
        </div>
      )}
    </div>
  );
}

export default Logo;
