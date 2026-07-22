import { useLoginForm } from '../../hooks/useAuth';

export const LoginPage = () => {
  const { formData, errors, isLoading, authError, handleChange, handleSubmit } = useLoginForm();

  return (
    <div className="min-h-screen w-full bg-surface lg:grid lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel */}
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-background px-14 py-12">
        {/* Subtle dot-grid canvas texture */}
        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage: 'radial-gradient(var(--color-border) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/[0.06] blur-2xl" />

        {/* Logo mark */}
        <div className="relative z-10 flex items-center gap-2.5">
          <svg width="24" height="24" viewBox="0 0 26 26" fill="none">
            <rect x="1" y="1" width="12" height="12" rx="2" stroke="var(--color-primary)" strokeWidth="1.6" />
            <rect x="13" y="13" width="12" height="12" rx="2" stroke="var(--color-muted)" strokeWidth="1.6" />
          </svg>
          <span className="font-mono text-[12.5px] tracking-[0.22em] text-muted uppercase">Colab</span>
        </div>

        {/* Headline */}
        <div className="relative z-10 max-w-md">
          <p className="mb-5 font-mono text-[11px] tracking-[0.25em] text-primary uppercase">
            Workspace access
          </p>
          <h1 className="text-[2.5rem] font-medium leading-[1.1] tracking-tight text-text">
            Where teams
            <br />
            build, together.
          </h1>
          <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-muted">
            Every change, every comment, every decision — in one shared canvas
            your whole team can see.
          </p>
        </div>

        {/* Footer status line */}
        <div className="relative z-10 flex items-center gap-4 font-mono text-[11.5px] text-muted">
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-success" />
            214 people online now
          </span>
          <span className="text-muted/50">·</span>
          <span>SOC 2 Type II certified</span>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center px-6 py-16 sm:px-10">
        <div className="w-full max-w-[380px]">
          {/* Mobile-only logo */}
          <div className="mb-10 flex items-center gap-2.5 lg:hidden">
            <svg width="22" height="22" viewBox="0 0 26 26" fill="none">
              <rect x="1" y="1" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.6" className="text-text" />
              <rect x="13" y="13" width="12" height="12" rx="2" stroke="var(--color-primary)" strokeWidth="1.6" />
            </svg>
            <span className="font-mono text-[11.5px] tracking-[0.22em] text-text uppercase">Colab</span>
          </div>

          <div className="mb-8">
            <h2 className="text-[1.6rem] font-medium tracking-tight text-text">Sign in</h2>
            <p className="mt-1.5 text-[14.5px] text-secondary">
              Enter your credentials to reach your workspace.
            </p>
          </div>

          {authError && (
            <div className="mb-5 border-l-2 border-error bg-error/[0.06] px-3.5 py-2.5">
              <p className="text-[13px] font-medium text-error">{authError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block font-mono text-[12px] uppercase tracking-wide text-secondary"
              >
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@company.com"
                disabled={isLoading}
                autoComplete="email"
                className={`w-full border bg-card px-3.5 py-2.5 text-[14.5px] text-text placeholder-muted transition-colors duration-150 focus:outline-none focus:border-text disabled:cursor-not-allowed disabled:opacity-50 ${
                  errors.email ? 'border-error' : 'border-border'
                }`}
              />
              {errors.email && <p className="mt-1.5 text-xs text-error">{errors.email}</p>}
            </div>

            {/* Password */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="font-mono text-[12px] uppercase tracking-wide text-secondary"
                >
                  Password
                </label>
                <a
                  href="/forgot-password"
                  className="text-[12.5px] text-secondary transition-colors duration-150 hover:text-text"
                >
                  Forgot?
                </a>
              </div>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                disabled={isLoading}
                autoComplete="current-password"
                className={`w-full border bg-card px-3.5 py-2.5 text-[14.5px] text-text placeholder-muted transition-colors duration-150 focus:outline-none focus:border-text disabled:cursor-not-allowed disabled:opacity-50 ${
                  errors.password ? 'border-error' : 'border-border'
                }`}
              />
              {errors.password && <p className="mt-1.5 text-xs text-error">{errors.password}</p>}
            </div>

            {/* Remember me */}
            <label className="flex cursor-pointer items-center gap-2 pt-1">
              <input
                type="checkbox"
                className="h-3.5 w-3.5 cursor-pointer rounded-none border-border text-primary focus:ring-0 focus:ring-offset-0"
              />
              <span className="text-[13.5px] text-secondary">Keep me signed in</span>
            </label>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="mt-2 w-full bg-primary px-4 py-2.5 text-[14.5px] font-medium tracking-wide text-text transition-colors duration-150 hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-primary/30 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path
                      className="opacity-90"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Signing in
                </span>
              ) : (
                'Sign in'
              )}
            </button>
          </form>

          <p className="mt-10 font-mono text-[12px] text-muted">
            Trouble signing in?{' '}
            <a
              href="/support"
              className="text-secondary underline underline-offset-2 hover:text-text"
            >
              Contact support
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};