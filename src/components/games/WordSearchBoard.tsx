import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { colors, fontFamily } from '../../theme';

export type GameCell = { row: number; col: number };
export type WordTarget = { id: string; word: string; label?: string; hint?: string };

type Props = {
  cells: string[][];
  targetWords: WordTarget[];
  foundIds: string[];
  selections?: Record<string, { start: GameCell; end: GameCell }>;
  disabled?: boolean;
  onSelect: (wordId: string, start: GameCell, end: GameCell) => void;
  onInvalid?: (message: string) => void;
};

/** Cuadrícula y selección de sopa compartida por repasos y evaluaciones. */
export default function WordSearchBoard({ cells, targetWords, foundIds, selections = {}, disabled, onSelect, onInvalid }: Props) {
  const [start, setStart] = useState<GameCell>();

  const marked = Object.entries(selections)
    .filter(([id]) => foundIds.includes(id))
    .flatMap(([, { start: from, end }]) => {
      const dr = end.row - from.row, dc = end.col - from.col;
      return Array.from({ length: Math.max(Math.abs(dr), Math.abs(dc)) + 1 }, (_, i) => ({
        row: from.row + Math.sign(dr) * i,
        col: from.col + Math.sign(dc) * i,
      }));
    });

  function choose(end: GameCell) {
    if (disabled) return;
    if (!start) { onInvalid?.(''); setStart(end); return; }
    const from = start;
    setStart(undefined);
    const dr = end.row - from.row, dc = end.col - from.col;
    if ((dr === 0 && dc === 0) || (dr !== 0 && dc !== 0 && Math.abs(dr) !== Math.abs(dc))) {
      onInvalid?.('Selecciona el inicio y el final de una palabra en línea recta.');
      return;
    }
    const texto = Array.from({ length: Math.max(Math.abs(dr), Math.abs(dc)) + 1 }, (_, i) =>
      cells[from.row + Math.sign(dr) * i]?.[from.col + Math.sign(dc) * i] ?? '').join('');
    const palabra = targetWords.find(item => item.word === texto || item.word === [...texto].reverse().join(''));
    if (!palabra) {
      onInvalid?.('Esa selección no corresponde a una palabra de la lista. Inténtalo otra vez.');
      return;
    }
    if (foundIds.includes(palabra.id)) return;
    onSelect(palabra.id, from, end);
  }

  return (
    <>
      <Text style={s.instruction}>Toca la primera y la última letra de cada palabra.</Text>
      <View style={s.grid}>{cells.map((row, r) => (
        <View key={r} style={s.gridRow}>{row.map((letter, c) => {
          const resaltada = marked.some(cell => cell.row === r && cell.col === c);
          const activa = start?.row === r && start?.col === c;
          return (
            <TouchableOpacity
              key={c}
              accessibilityRole="button"
              accessibilityLabel={`Fila ${r + 1}, columna ${c + 1}, ${letter}`}
              accessibilityState={{ selected: activa || resaltada, disabled: !!disabled }}
              disabled={disabled}
              onPress={() => choose({ row: r, col: c })}
              style={[s.cell, resaltada && s.foundCell, activa && s.selected]}
            >
              <Text style={s.cellText}>{letter}</Text>
            </TouchableOpacity>
          );
        })}</View>
      ))}</View>
      <View style={s.wordList}>{targetWords.map(word => {
        const found = foundIds.includes(word.id);
        return (
          <View key={word.id} style={[s.wordChip, found && s.foundWord]}>
            <Svg width={14} height={14} viewBox="0 0 16 16">
              <Circle cx="8" cy="8" r="6" fill={found ? colors.green : 'none'} stroke={found ? colors.green : colors.inkMuted} />
              {found && <Path d="m4 8 3 3 5-6" fill="none" stroke="white" strokeWidth={1.5} />}
            </Svg>
            <Text style={[s.wordText, found && { color: colors.greenDeep }]}>{word.label ?? word.word}</Text>
          </View>
        );
      })}</View>
    </>
  );
}

const s = StyleSheet.create({
  instruction: { color: colors.inkMuted, fontSize: 12, lineHeight: 18, marginBottom: 14, fontFamily: fontFamily.regular },
  grid: { gap: 3 },
  gridRow: { flexDirection: 'row', gap: 3 },
  cell: { flex: 1, aspectRatio: 1, backgroundColor: '#F1F6F4', borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  cellText: { fontFamily: fontFamily.regular, fontSize: 13, color: colors.ink },
  foundCell: { backgroundColor: '#D5F6E6' },
  selected: { borderWidth: 2, borderColor: colors.green },
  wordList: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 22 },
  wordChip: { backgroundColor: colors.background, borderRadius: 14, padding: 7, flexDirection: 'row', alignItems: 'center', gap: 4 },
  wordText: { color: colors.inkMuted, fontSize: 11, fontFamily: fontFamily.regular },
  foundWord: { backgroundColor: colors.mintWash },
});
