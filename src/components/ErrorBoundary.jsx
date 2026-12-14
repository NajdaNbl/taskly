import { Component } from 'react';
import { translate } from '../i18n';
import { detectInitialLanguage, getStoredLanguage } from '../lib/storage';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Taskly ErrorBoundary:', error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      const lang = getStoredLanguage(detectInitialLanguage());
      return (
        <div className="flex min-h-dvh w-full justify-center bg-[#f1f5f9]">
          <div className="flex min-h-dvh w-full max-w-[393px] flex-col items-center justify-center bg-white px-8 text-center shadow-[0_20px_50px_rgba(15,23,42,0.08)]">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-[#dc2626]">
              <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
                <path
                  d="M12 8V12.5M12 16H12.01"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <h1 className="font-jakarta text-[20px] font-bold leading-snug text-[#0f172a]">
              {translate(lang, 'errorBoundary.title')}
            </h1>
            <p className="font-jakarta mt-2 text-[13.5px] leading-relaxed text-[#64748b]">
              {translate(lang, 'errorBoundary.description')}
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="font-jakarta mt-6 cursor-pointer rounded-[12px] bg-[#0fa968] px-6 py-3 text-[14px] font-bold text-white shadow-[0px_10px_24px_-4px_rgba(15,169,104,0.45)] transition-transform active:scale-95"
            >
              {translate(lang, 'errorBoundary.reload')}
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
