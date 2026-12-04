import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { colors, fontFamily } from '../../theme';

export type HangmanPuzzle = { id: string; hint?: string; wordLength: number; maxMistakes: number };

type Props = {
  puzzles: HangmanPuzzle[];
  index: number;
  mistakesRemaining: number;
  guessedLetters: string[];
  revealedMask?: string;
  disabled?: boolean;
  onGuess: (puzzleId: string, letter: string) => void;
};

const LETTERS = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('');

/** Ahorcado compartido por repasos y evaluaciones; el servidor revela la máscara cuando la tiene. */
export default function HangmanBoard({ puzzles, index, mistakesRemaining, guessedLetters, revealedMask, disabled, onGuess }: Props) {
  const puzzle = puzzles[index];
  if (!puzzle) return null;
  const attempts = puzzle.maxMistakes - mistakesRemaining;
  const finished = revealedMask ? !revealedMask.includes('_') || mistakesRemaining === 0 : false;

  return (
    <>
      <View style={s.hangmanRow}>
        <Drawing mistakes={attempts} />
        <View style={s.attempts}><Text style={s.body}>Intentos</Text><Text style={s.counter}>{mistakesRemaining} de {puzzle.maxMistakes}</Text></View>
      </View>
      <View style={s.mask}>
        {(revealedMask ?? '_'.repeat(puzzle.wordLength)).split('').map((letter, i) => (
          <Text key={i} style={s.maskLetter}>{letter === '_' ? ' ' : letter}</Text>
        ))}
      </View>
      <View style={s.keyboard}>{LETTERS.map(letter => {
        const used = guessedLetters.includes(letter);
        const hit = used && Boolean(revealedMask?.includes(letter));
        return (
          <TouchableOpacity
            key={letter}
            accessibilityRole="button"
            accessibilityLabel={`Letra ${letter}`}
            accessibilityState={{ disabled: !!disabled || used || finished }}
            disabled={disabled || used || finished}
            onPress={() => onGuess(puzzle.id, letter)}
            style={[s.key, used && s.usedKey, hit && s.hitKey]}
          >
            <Text style={[s.keyText, hit && { color: colors.surface }]}>{letter}</Text>
          </TouchableOpacity>
        );
      })}</View>
      {!revealedMask && guessedLetters.length > 0 && (
        <Text style={s.guessed}>Tus letras: {guessedLetters.join(' · ')}</Text>
      )}
    </>
  );
}

function Drawing({ mistakes }: { mistakes: number }) {
  return (
    <View style={s.drawing}>
      <Svg width={150} height={110} viewBox="0 0 150 110" accessibilityLabel={`${mistakes} errores`}>
        <Path d="M20 102h85M40 102V12h60v17M40 34l22-22" stroke={colors.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
        {mistakes >= 1 && <Circle cx="100" cy="38" r="9" stroke={colors.ink} strokeWidth={3} fill="none" />}
        {mistakes >= 2 && <Path d="M100 47v27" stroke={colors.ink} strokeWidth={3} />}
        {mistakes >= 3 && <Path d="m100 53-17 12" stroke={colors.ink} strokeWidth={3} />}
        {mistakes >= 4 && <Path d="m100 53 17 12" stroke={colors.ink} strokeWidth={3} />}
        {mistakes >= 5 && <Path d="m100 74-14 19" stroke={colors.ink} strokeWidth={3} />}
        {mistakes >= 6 && <Path d="m100 74 14 19" stroke={colors.ink} strokeWidth={3} />}
      </Svg>
    </View>
  );
}

const s = StyleSheet.create({
  body: { color: colors.inkMuted, fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 21 },
  counter: { color: colors.ink, fontFamily: fontFamily.bold, fontSize: 14 },
  hangmanRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', gap: 8 },
  drawing: { backgroundColor: colors.background, borderRadius: 24, padding: 6 },
  attempts: { backgroundColor: colors.mintWash, padding: 12, borderRadius: 24 },
  mask: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, justifyContent: 'center', marginVertical: 28 },
  maskLetter: { minWidth: 24, textAlign: 'center', paddingVertical: 7, borderBottomWidth: 2, borderColor: colors.green, backgroundColor: colors.background, color: colors.ink, fontFamily: fontFamily.bold, fontSize: 18 },
  keyboard: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 7 },
  key: { width: 30, minHeight: 36, backgroundColor: colors.border, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  usedKey: { opacity: 0.4 },
  hitKey: { backgroundColor: colors.green, opacity: 1 },
  keyText: { color: colors.ink, fontFamily: fontFamily.bold, fontSize: 18 },
  guessed: { color: colors.inkMuted, fontFamily: fontFamily.regular, fontSize: 12, textAlign: 'center', marginTop: 14 },
});
