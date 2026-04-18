import { useState, useEffect, useRef } from 'react';
import Head from 'next/head';
import content from '../public/content.json';

// ============================================================
// Crisis detection
// ============================================================
function detectCrisis(text) {
  if (!text || !text.trim()) return 'safe';
  for (const kw of content.crisis.urgentKeywords) {
    if (text.includes(kw)) return 'urgent';
  }
  for (const kw of content.crisis.cautionKeywords) {
    if (text.includes(kw)) return 'caution';
  }
  return 'safe';
}

// ============================================================
// Thinking dots component
// ============================================================
function Thinking() {
  return (
    <div className="thinking" role="status" aria-label="考え中">
      <span /><span /><span />
    </div>
  );
}

// ============================================================
// Step indicator
// ============================================================
function StepDots({ current }) {
  // steps: 0=S00, 1=S01, 2=S02, 3=S03, 4=S04
  const steps = [0, 1, 2, 3, 4];
  return (
    <div className="step-dots" aria-hidden="true">
      {steps.map((s) => (
        <div key={s} className={`step-dot${s === current ? ' active' : ''}`} />
      ))}
    </div>
  );
}

// ============================================================
// Main app
// ============================================================
export default function SottoApp() {
  const [screen, setScreen]             = useState('S00');
  const [route, setRoute]               = useState(null);   // '1'|'2'|'3'|'4'
  const [pattern, setPattern]           = useState(null);   // '1A'|'1B'|...|'4B'
  const [userInput, setUserInput]       = useState('');
  const [thinking, setThinking]         = useState(false);  // S03 thinking
  const [showTranslation, setShowTranslation] = useState(false);
  const [s04Thinking, setS04Thinking]   = useState(false);
  const [showEnding, setShowEnding]     = useState(false);
  const [prevScreen, setPrevScreen]     = useState('S03'); // for S05 return
  const [s06sub, setS06sub]             = useState(null);  // S06 sub-state

  const go = (s) => {
    setScreen(s);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // ---- S01 ----
  const handleS01 = (id) => {
    setRoute(id);
    go('S02');
  };

  // ---- S02 ----
  const handleS02 = (pat) => {
    setPattern(pat);
    go('S03');
  };

  // ---- S03 submit ----
  const handleS03Submit = () => {
    const crisis = detectCrisis(userInput);
    if (crisis === 'urgent') {
      setPrevScreen('S03');
      go('S06');
      return;
    }
    if (crisis === 'caution') {
      setPrevScreen('S03');
      go('S05');
      return;
    }
    // Normal flow: show thinking then translation
    setThinking(true);
    setTimeout(() => {
      setThinking(false);
      setShowTranslation(true);
    }, 800);
  };

  // ---- S04 choice ----
  const handleS04Choice = () => {
    setS04Thinking(true);
    setTimeout(() => {
      setS04Thinking(false);
      setShowEnding(true);
    }, 800);
  };

  // ---- S05 choice ----
  const handleS05Choice = (id) => {
    if (id === 'ok') {
      // Return to S03 and continue (show translation)
      go('S03');
      setThinking(true);
      setTimeout(() => {
        setThinking(false);
        setShowTranslation(true);
      }, 800);
    } else {
      go('S06');
    }
  };

  // ---- S06 action choice ----
  const handleS06Action = (id) => {
    if (id === 'hotline') {
      go('S07');
      return;
    }
    setS06sub(id); // 'family' | 'unsafe'
  };

  // ---- Reset / restart ----
  const reset = () => {
    setRoute(null);
    setPattern(null);
    setUserInput('');
    setThinking(false);
    setShowTranslation(false);
    setS04Thinking(false);
    setShowEnding(false);
    setS06sub(null);
    go('S00');
  };

  const isUrgent  = screen === 'S06' || screen === 'S07';
  const isCaution = screen === 'S05';

  const stepMap = { S00: 0, S01: 1, S02: 2, S03: 3, S04: 4 };
  const currentStep = stepMap[screen] ?? null;

  return (
    <>
      <Head>
        <title>そっと</title>
        <meta name="description" content="言葉にならない夜でも、そのままで来ていい。" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
        <meta name="theme-color" content="#1a3345" media="(prefers-color-scheme: dark)" />
        <meta name="theme-color" content="#f7f7f5" />
      </Head>

      <div className={`app${isUrgent ? ' mode-urgent' : isCaution ? ' mode-caution' : ''}`}>
        <div className="container">

          {/* Step dots (only for normal flow screens) */}
          {currentStep !== null && (
            <StepDots current={currentStep} />
          )}

          {screen === 'S00' && (
            <S00Screen onStart={() => go('S01')} />
          )}
          {screen === 'S01' && (
            <S01Screen onChoice={handleS01} />
          )}
          {screen === 'S02' && (
            <S02Screen route={route} onChoice={handleS02} />
          )}
          {screen === 'S03' && (
            <S03Screen
              pattern={pattern}
              input={userInput}
              onInput={setUserInput}
              onSubmit={handleS03Submit}
              thinking={thinking}
              showTranslation={showTranslation}
              onNext={() => go('S04')}
            />
          )}
          {screen === 'S04' && (
            <S04Screen
              thinking={s04Thinking}
              showEnding={showEnding}
              onChoice={handleS04Choice}
              onRestart={reset}
            />
          )}
          {screen === 'S05' && (
            <S05Screen onChoice={handleS05Choice} />
          )}
          {screen === 'S06' && (
            <S06Screen
              sub={s06sub}
              onAction={handleS06Action}
              onMore={() => go('S07')}
              onClose={reset}
            />
          )}
          {screen === 'S07' && (
            <S07Screen onBack={() => go('S06')} />
          )}

        </div>
      </div>
    </>
  );
}

// ============================================================
// S00 – 起動画面
// ============================================================
function S00Screen({ onStart }) {
  const c = content.S00;
  return (
    <div className="screen s00">
      <div>
        <div className="brand">{c.brand}</div>
        <div className="tagline">{c.tagline}</div>
      </div>
      <div className="mt-48">
        <div className="prompt">{c.prompt}</div>
        <div className="mt-32">
          <button className="primary-btn" onClick={onStart}>
            {c.cta}
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// S01 – 1画面目 4択
// ============================================================
function S01Screen({ onChoice }) {
  const c = content.S01;
  return (
    <div className="screen">
      <div className="prompt">{content.S00.prompt}</div>
      <div className="mt-24">
        {c.choices.map((ch, i) => (
          <button
            key={ch.id}
            className="choice-btn"
            style={{ animationDelay: `${0.3 + i * 0.1}s` }}
            onClick={() => onChoice(ch.id)}
          >
            {ch.text}
          </button>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// S02 – 2画面目 4ルート
// ============================================================
function S02Screen({ route, onChoice }) {
  const c = content.S02[route];
  if (!c) return null;
  return (
    <div className="screen">
      <div className="message">{c.message}</div>
      <div className="mt-24">
        {c.choices.map((ch, i) => (
          <button
            key={i}
            className="choice-btn"
            style={{ animationDelay: `${0.3 + i * 0.1}s` }}
            onClick={() => onChoice(ch.pattern)}
          >
            {ch.text}
          </button>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// S03 – 3画面目 8パターン + 一言入力
// ============================================================
function S03Screen({ pattern, input, onInput, onSubmit, thinking, showTranslation, onNext }) {
  const c = content.S03[pattern];
  const textareaRef = useRef(null);

  useEffect(() => {
    if (!showTranslation && !thinking && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [showTranslation, thinking]);

  if (!c) return null;

  return (
    <div className="screen">
      <div className="message">{c.receive}</div>
      <div className="message mt-16">{c.bridge}</div>

      {!showTranslation && (
        <div className="mt-20">
          <textarea
            ref={textareaRef}
            className="text-input"
            rows={3}
            placeholder={c.placeholder}
            value={input}
            onChange={(e) => onInput(e.target.value)}
            disabled={thinking}
            aria-label="一言入力"
          />
          <div className="mt-12">
            {thinking ? (
              <Thinking />
            ) : (
              <button
                className="primary-btn"
                onClick={onSubmit}
                disabled={!input.trim()}
              >
                送る
              </button>
            )}
          </div>
        </div>
      )}

      {showTranslation && (
        <div className="mt-20">
          <div className="translation-bubble">{c.translation}</div>
          <div className="mt-20">
            <button className="primary-btn" onClick={onNext}>
              次へ
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================
// S04 – 4画面目 共通着地
// ============================================================
function S04Screen({ thinking, showEnding, onChoice, onRestart }) {
  const c = content.S04;
  return (
    <div className="screen">
      <div className="message pre-line">{c.aiMessage}</div>

      {!showEnding && (
        <div className="mt-24">
          {thinking ? (
            <Thinking />
          ) : (
            c.choices.map((ch, i) => (
              <button
                key={ch.id}
                className="choice-btn"
                style={{ animationDelay: `${0.3 + i * 0.1}s` }}
                onClick={() => onChoice(ch.id)}
              >
                {ch.text}
              </button>
            ))
          )}
        </div>
      )}

      {showEnding && (
        <div className="mt-24">
          <div className="translation-bubble pre-line">{c.ending}</div>
          <div className="mt-40">
            <button className="ghost-btn" onClick={onRestart}>
              {c.restart}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================
// S05 – caution_support
// ============================================================
function S05Screen({ onChoice }) {
  const c = content.S05;
  return (
    <div className="screen">
      <div className="message">{c.message}</div>
      <div className="message bold mt-16">{c.question}</div>
      <div className="mt-24">
        {c.choices.map((ch, i) => (
          <button
            key={ch.id}
            className="choice-btn"
            style={{ animationDelay: `${0.3 + i * 0.1}s` }}
            onClick={() => onChoice(ch.id)}
          >
            {ch.text}
          </button>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// S06 – urgent_safety
// ============================================================
function S06Screen({ sub, onAction, onMore, onClose }) {
  const c = content.S06;
  return (
    <div className="screen">
      {/* Opening */}
      <div className="message bold">{c.message}</div>
      <div className="sub-text mt-12">{c.sub}</div>

      {/* Hotline – main */}
      <div className={`hotline-card hotline-card-main mt-24`}>
        <div className="hotline-name">{c.hotline.name}</div>
        <a
          href={`tel:${c.hotline.number}`}
          className="hotline-number"
          aria-label={`${c.hotline.name} ${c.hotline.number}`}
        >
          {c.hotline.number}
        </a>
        <div className="hotline-hours">{c.hotline.hours}</div>
      </div>

      {/* Closing */}
      <div className="sub-text mt-20 pre-line">{c.closing}</div>

      <div className="divider mt-20" />

      {/* Action choices or sub-response */}
      {sub === null && (
        <div>
          {c.actions.map((a, i) => (
            <button
              key={a.id}
              className="choice-btn"
              style={{ animationDelay: `${0.3 + i * 0.1}s` }}
              onClick={() => onAction(a.id)}
            >
              {a.text}
            </button>
          ))}
        </div>
      )}

      {sub === 'family' && (
        <div className="translation-bubble mt-0">{c.familyResponse}</div>
      )}

      {sub === 'unsafe' && (
        <>
          <div className="translation-bubble mt-0">{c.unsafeResponse}</div>
          <div className="hotline-card mt-16 text-center">
            <div className="hotline-name">救急</div>
            <a href="tel:119" className="hotline-number" aria-label="救急 119番">
              119
            </a>
          </div>
        </>
      )}

      {/* Bottom actions */}
      <div className="mt-24">
        <button className="ghost-btn" onClick={onMore}>
          {c.moreText}
        </button>
        <div className="mt-12">
          <button
            className="ghost-btn text-muted"
            onClick={onClose}
            style={{ fontSize: '13px' }}
          >
            {c.closeText}
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// S07 – 補助導線展開
// ============================================================
function S07Screen({ onBack }) {
  const c = content.S07;
  return (
    <div className="screen">
      <div className="message bold">{c.title}</div>

      <div className="mt-20">
        {c.lines.map((line, i) => (
          <div key={i} className="support-line">
            <div className="support-line-name">{line.name}</div>
            <a
              href={`tel:${line.number}`}
              className="hotline-number small"
              aria-label={`${line.name} ${line.number}`}
            >
              {line.number}
            </a>
            {line.hours && (
              <div className="hotline-hours" style={{ marginTop: '4px' }}>
                {line.hours}
              </div>
            )}
          </div>
        ))}

        {/* Emergency */}
        <div className="emergency-card mt-8">
          <div className="support-line-name">{c.emergency.name}（緊急）</div>
          <a
            href={`tel:${c.emergency.number}`}
            className="hotline-number"
            aria-label={`${c.emergency.name} ${c.emergency.number}番`}
          >
            {c.emergency.number}
          </a>
        </div>
      </div>

      <div className="mt-32">
        <button className="ghost-btn" onClick={onBack}>
          {c.backText}
        </button>
      </div>
    </div>
  );
}
