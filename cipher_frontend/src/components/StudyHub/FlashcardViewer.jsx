// C.I.P.H.E.R. v3.0 — FlashcardViewer Component
// Agent H3 — Interactive flashcard UI with flip animation, navigation, shuffle
// N.O.R.M.A. Pattern: inline CSS-in-JS + companion .css

import React, { useState, useCallback, useMemo } from 'react';
import THEME from '../../utils/theme';
import { useResponsive } from '../../hooks/useResponsive';
import Button from '../common/Button';
import Badge from '../common/Badge';
import ProgressBar from '../common/ProgressBar';
import Loading from '../common/Loading';

const FlashcardViewer = ({ cards = [], notebookId, onGenerate }) => {
  const { isMobile } = useResponsive();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [cardOrder, setCardOrder] = useState(null); // null = original order
  const [numCardsInput, setNumCardsInput] = useState(10);
  const [generating, setGenerating] = useState(false);
  const [viewedCards, setViewedCards] = useState(new Set());

  // Ordered cards (shuffled or original)
  const orderedCards = useMemo(() => {
    if (!cards || cards.length === 0) return [];
    if (cardOrder) return cardOrder.map((i) => cards[i]);
    return cards;
  }, [cards, cardOrder]);

  const currentCard = orderedCards[currentIndex] || null;

  // Navigation
  const goToPrev = useCallback(() => {
    setIsFlipped(false);
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const goToNext = useCallback(() => {
    setIsFlipped(false);
    setViewedCards((prev) => new Set([...prev, currentIndex]));
    setCurrentIndex((prev) => Math.min(orderedCards.length - 1, prev + 1));
  }, [orderedCards.length, currentIndex]);

  // Flip card
  const handleFlip = useCallback(() => {
    setIsFlipped((prev) => !prev);
    setViewedCards((prev) => new Set([...prev, currentIndex]));
  }, [currentIndex]);

  // Shuffle
  const handleShuffle = useCallback(() => {
    const indices = cards.map((_, i) => i);
    // Fisher-Yates shuffle
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    setCardOrder(indices);
    setCurrentIndex(0);
    setIsFlipped(false);
    setViewedCards(new Set());
  }, [cards]);

  // Reset order
  const handleResetOrder = useCallback(() => {
    setCardOrder(null);
    setCurrentIndex(0);
    setIsFlipped(false);
    setViewedCards(new Set());
  }, []);

  // Generate new cards
  const handleGenerate = useCallback(async () => {
    setGenerating(true);
    try {
      await onGenerate(numCardsInput);
      setCurrentIndex(0);
      setIsFlipped(false);
      setViewedCards(new Set());
      setCardOrder(null);
    } finally {
      setGenerating(false);
    }
  }, [onGenerate, numCardsInput]);

  // ---- Inline Styles ----
  const headerStyle = {
    fontFamily: THEME.fonts.heading,
    fontSize: isMobile ? '0.95rem' : '1.1rem',
    color: THEME.colors.cyan,
    margin: '0 0 8px 0',
    letterSpacing: '1.5px',
  };

  const subtextStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '0.85rem',
    color: THEME.colors.textSecondary,
    margin: '0 0 20px 0',
  };

  const controlsRowStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    marginBottom: '24px',
    flexWrap: 'wrap',
  };

  const generateRowStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    marginBottom: '24px',
    flexWrap: 'wrap',
  };

  const inputStyle = {
    width: '70px',
    padding: '8px 10px',
    borderRadius: THEME.borderRadius.sm,
    border: `1px solid ${THEME.colors.border}`,
    background: THEME.colors.bgInput,
    color: THEME.colors.textPrimary,
    fontFamily: THEME.fonts.mono,
    fontSize: '0.85rem',
    textAlign: 'center',
  };

  const cardFrontTextStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: isMobile ? '1rem' : '1.15rem',
    color: THEME.colors.textPrimary,
    textAlign: 'center',
    lineHeight: 1.65,
    fontWeight: 600,
  };

  const cardBackTextStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: isMobile ? '0.9rem' : '1rem',
    color: THEME.colors.textPrimary,
    textAlign: 'center',
    lineHeight: 1.65,
  };

  const flipHintStyle = {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.7rem',
    color: THEME.colors.textMuted,
    textAlign: 'center',
    marginTop: '12px',
    letterSpacing: '0.5px',
  };

  const categoryBadgeStyle = {
    position: 'absolute',
    top: '12px',
    right: '12px',
  };

  const sideIndicatorStyle = {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.68rem',
    color: THEME.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: '1.5px',
    marginBottom: '16px',
  };

  const navRowStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: '20px',
  };

  const navBtnStyle = (disabled) => ({
    padding: '8px 18px',
    border: `1px solid ${THEME.colors.border}`,
    borderRadius: THEME.borderRadius.sm,
    background: 'transparent',
    color: disabled ? THEME.colors.textMuted : THEME.colors.textSecondary,
    fontFamily: THEME.fonts.body,
    fontSize: '0.88rem',
    fontWeight: 600,
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.4 : 1,
    transition: `all ${THEME.transitions.fast}`,
  });

  const counterStyle = {
    fontFamily: THEME.fonts.mono,
    fontSize: '0.82rem',
    color: THEME.colors.cyan,
    letterSpacing: '1px',
  };

  const emptyStyle = {
    textAlign: 'center',
    padding: '48px 20px',
  };

  const emptyTextStyle = {
    fontFamily: THEME.fonts.body,
    fontSize: '0.95rem',
    color: THEME.colors.textMuted,
    marginBottom: '20px',
  };

  // ---- Empty state: generate cards ----
  if (!cards || cards.length === 0) {
    return (
      <div style={emptyStyle}>
        <h3 style={headerStyle}>{'\u2B12'} Flashcards</h3>
        <p style={emptyTextStyle}>
          No flashcards generated yet. Choose how many cards to create from your notebook.
        </p>
        <div style={generateRowStyle}>
          <label style={{ fontFamily: THEME.fonts.body, fontSize: '0.85rem', color: THEME.colors.textSecondary }}>
            Number of cards:
          </label>
          <input
            type="number"
            min="3"
            max="50"
            value={numCardsInput}
            onChange={(e) => setNumCardsInput(Math.max(3, Math.min(50, parseInt(e.target.value) || 10)))}
            style={inputStyle}
          />
          <Button
            onClick={handleGenerate}
            loading={generating}
            disabled={!notebookId}
          >
            Generate Flashcards
          </Button>
        </div>
      </div>
    );
  }

  if (generating) return <Loading message="Generating flashcards..." />;

  return (
    <div>
      <h3 style={headerStyle}>{'\u2B12'} Flashcards</h3>
      <p style={subtextStyle}>
        Click the card to flip it. Use arrows to navigate.
      </p>

      {/* Progress */}
      <div style={{ marginBottom: '20px' }}>
        <ProgressBar
          value={viewedCards.size}
          max={orderedCards.length}
          label="Progress"
          color={THEME.colors.cyan}
        />
      </div>

      {/* Controls */}
      <div style={controlsRowStyle}>
        <Button variant="ghost" onClick={handleShuffle}>
          Shuffle
        </Button>
        <Button variant="ghost" onClick={handleResetOrder}>
          Reset Order
        </Button>
        <span style={{ fontFamily: THEME.fonts.mono, fontSize: '0.75rem', color: THEME.colors.textMuted }}>
          {orderedCards.length} cards
        </span>
      </div>

      {/* ---- Flashcard ---- */}
      {currentCard && (
        <div className="studyhub-flashcard-wrapper" onClick={handleFlip}>
          <div className={`studyhub-flashcard-inner${isFlipped ? ' flipped' : ''}`}>
            {/* Front */}
            <div className="studyhub-flashcard-front">
              {currentCard.category && (
                <div style={categoryBadgeStyle}>
                  <Badge variant="info">{currentCard.category}</Badge>
                </div>
              )}
              <span style={sideIndicatorStyle}>Question</span>
              <div style={cardFrontTextStyle}>
                {currentCard.front || currentCard.question || 'No question'}
              </div>
              <p style={flipHintStyle}>Click to reveal answer</p>
            </div>

            {/* Back */}
            <div className="studyhub-flashcard-back">
              {currentCard.category && (
                <div style={categoryBadgeStyle}>
                  <Badge variant="success">{currentCard.category}</Badge>
                </div>
              )}
              <span style={sideIndicatorStyle}>Answer</span>
              <div style={cardBackTextStyle}>
                {currentCard.back || currentCard.answer || 'No answer'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <div style={navRowStyle}>
        <button
          style={navBtnStyle(currentIndex === 0)}
          onClick={goToPrev}
          disabled={currentIndex === 0}
        >
          {'\u2190'} Prev
        </button>
        <span style={counterStyle}>
          {currentIndex + 1} / {orderedCards.length}
        </span>
        <button
          style={navBtnStyle(currentIndex === orderedCards.length - 1)}
          onClick={goToNext}
          disabled={currentIndex === orderedCards.length - 1}
        >
          Next {'\u2192'}
        </button>
      </div>
    </div>
  );
};

export default FlashcardViewer;
