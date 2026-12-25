const { useState, useMemo } = React;

function App() {
  const data = window.QUIZ_DATA || [];
  const [selectedChapter, setSelectedChapter] = useState("all");
  const [mode, setMode] = useState("practice"); // practice | exam
  const [searchTerm, setSearchTerm] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [examSubmitted, setExamSubmitted] = useState(false);

  const filteredQuestions = useMemo(() => {
    let list = [];
    data.forEach((chapter) => {
      if (selectedChapter === "all" || selectedChapter === chapter.id) {
        chapter.questions.forEach((q) => {
          list.push({
            ...q,
            chapterTitle: chapter.title,
            uid: `${chapter.id}-${q.id}`
          });
        });
      }
    });
    if (searchTerm.trim()) {
      const term = searchTerm.trim().toLowerCase();
      list = list.filter((item) => item.q.toLowerCase().includes(term));
    }
    return list;
  }, [data, selectedChapter, searchTerm]);

  const currentQuestion = filteredQuestions[currentIndex] || null;

  const stats = useMemo(() => {
    let answered = 0;
    let correct = 0;
    filteredQuestions.forEach((item) => {
      if (answers[item.uid] !== undefined) {
        answered++;
        if (answers[item.uid] === item.answer) {
          correct++;
        }
      }
    });
    return {
      total: filteredQuestions.length,
      answered,
      correct,
      wrong: answered - correct,
      pct: filteredQuestions.length ? Math.round((answered / filteredQuestions.length) * 100) : 0
    };
  }, [filteredQuestions, answers]);

  const handleSelect = (uid, value) => {
    if (mode === "exam" && examSubmitted) return;
    setAnswers((prev) => ({ ...prev, [uid]: value }));
  };

  const resetQuiz = () => {
    setAnswers({});
    setCurrentIndex(0);
    setExamSubmitted(false);
  };

  const changeChapter = (id) => {
    setSelectedChapter(id);
    setCurrentIndex(0);
    setExamSubmitted(false);
  };

  return (
    <div className="app-wrapper">
      <header className="header">
        <div>
          <h1>بنك أسئلة <span>المالية العامة</span></h1>
          <p className="header-sub">منصة تفاعلية للأسئلة والتدريب والاختبار الذاتي</p>
        </div>
        <div className="author-badge">من إعداد Emad Kahraba</div>
      </header>

      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">إجمالي الأسئلة</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.answered}</div>
          <div className="stat-label">تمت الإجابة</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{mode === "practice" || examSubmitted ? stats.correct : "—"}</div>
          <div className="stat-label">إجابات صحيحة</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.pct}%</div>
          <div className="stat-label">نسبة التقدم</div>
        </div>
      </section>

      <section className="controls-panel">
        <div className="mode-row">
          <div className="btn-group">
            <button
              className={`btn ${mode === "practice" ? "active" : ""}`}
              onClick={() => { setMode("practice"); setExamSubmitted(false); }}
            >
              وضع التدريب
            </button>
            <button
              className={`btn ${mode === "exam" ? "active" : ""}`}
              onClick={() => { setMode("exam"); resetQuiz(); }}
            >
              وضع الامتحان
            </button>
            <button className="btn" onClick={resetQuiz}>إعادة البدء</button>
          </div>
          <input
            type="text"
            className="search-input"
            placeholder="ابحث داخل الأسئلة..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentIndex(0); }}
          />
        </div>

        <div className="btn-group">
          <button
            className={`btn ${selectedChapter === "all" ? "active" : ""}`}
            onClick={() => changeChapter("all")}
          >
            الكل
          </button>
          {data.map((ch) => (
            <button
              key={ch.id}
              className={`btn ${selectedChapter === ch.id ? "active" : ""}`}
              onClick={() => changeChapter(ch.id)}
            >
              {ch.title}
            </button>
          ))}
        </div>
      </section>

      <div className="progress-wrap">
        <div className="progress-fill" style={{ width: `${stats.pct}%` }}></div>
      </div>

      {mode === "exam" && examSubmitted && (
        <div className="result-card">
          <h2>نتيجة الامتحان</h2>
          <div className="result-score">
            {stats.correct} / {stats.total}
          </div>
          <p className="header-sub">
            النسبة المئوية: {stats.total ? Math.round((stats.correct / stats.total) * 100) : 0}%
          </p>
          <div style={{ marginTop: "16px" }}>
            <button className="btn btn-primary" onClick={resetQuiz}>إعادة الامتحان</button>
          </div>
        </div>
      )}

      {currentQuestion ? (
        <main className="question-card">
          <div className="q-meta">
            <span className="q-badge pink">{currentQuestion.chapterTitle}</span>
            <span className="q-badge">
              سؤال {currentIndex + 1} من {filteredQuestions.length}
            </span>
          </div>

          <h2 className="q-text">{currentQuestion.q}</h2>

          <div className="options-list">
            {(currentQuestion.type === "tf"
              ? [
                  { label: "صح (✓)", val: true },
                  { label: "خطأ (✗)", val: false }
                ]
              : currentQuestion.options.map((opt, idx) => ({ label: opt, val: idx }))
            ).map((opt) => {
              const userVal = answers[currentQuestion.uid];
              const isSelected = userVal === opt.val;
              const showFeedback = mode === "practice" ? userVal !== undefined : examSubmitted;
              const isCorrect = opt.val === currentQuestion.answer;

              let cls = "option-btn";
              if (showFeedback) {
                if (isCorrect) cls += " correct";
                else if (isSelected && !isCorrect) cls += " wrong";
              } else if (isSelected) {
                cls += " selected";
              }

              return (
                <button
                  key={String(opt.val)}
                  className={cls}
                  onClick={() => handleSelect(currentQuestion.uid, opt.val)}
                >
                  <span>{opt.label}</span>
                  {showFeedback && isCorrect && <span>✓</span>}
                  {showFeedback && isSelected && !isCorrect && <span>✗</span>}
                </button>
              );
            })}
          </div>

          {(mode === "practice" ? answers[currentQuestion.uid] !== undefined : examSubmitted) &&
            currentQuestion.correction && (
              <div className="correction-box">
                <strong>التصويب:</strong> {currentQuestion.correction}
              </div>
            )}

          <div className="nav-actions">
            <button
              className="btn"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            >
              السابق
            </button>

            <div className="btn-group">
              {mode === "exam" && !examSubmitted && (
                <button className="btn btn-primary" onClick={() => setExamSubmitted(true)}>
                  إنهاء وعرض النتيجة
                </button>
              )}
              <button
                className="btn btn-primary"
                disabled={currentIndex >= filteredQuestions.length - 1}
                onClick={() => setCurrentIndex((i) => Math.min(filteredQuestions.length - 1, i + 1))}
              >
                التالي
              </button>
            </div>
          </div>
        </main>
      ) : (
        <div className="result-card">
          <p>لا توجد أسئلة مطابقة لبحثك.</p>
        </div>
      )}

      <footer className="footer">
        من إعداد <strong>Emad Kahraba</strong> • بنك أسئلة المالية العامة
      </footer>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
