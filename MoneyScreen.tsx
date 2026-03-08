import { useState, useMemo } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView, TextInput, Dimensions, Image } from 'react-native';
import { useApp } from './AppContext';
import { TrendingUp, TrendingDown, Wallet, Trash2, X, Plus, ChevronRight, ArrowLeft } from 'lucide-react-native';
import Toast from 'react-native-toast-message';
import { THEME } from './theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const CATEGORIES = {
  income: ['Taschengeld', 'Nebenjob', 'Geschenk', 'Verkauf', 'Sonstiges'],
  expense: ['Essen', 'Kleidung', 'Gaming', 'Handy', 'Transport', 'Freizeit', 'Sonstiges'],
};

export default function MoneyScreen() {
  const { money, addMoneyEntry, removeMoneyEntry, setScreen, addXP } = useApp();
  const [showAdd, setShowAdd] = useState(false);
  const [addType, setAddType] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [note, setNote] = useState('');
  const insets = useSafeAreaInsets();

  const stats = useMemo(() => {
    const thisMonth = money.filter(m => {
      const d = new Date(m.date);
      const now = new Date();
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
    const income = thisMonth.filter(m => m.type === 'income').reduce((s, m) => s + m.amount, 0);
    const expense = thisMonth.filter(m => m.type === 'expense').reduce((s, m) => s + m.amount, 0);
    return { income, expense, balance: income - expense, entries: thisMonth };
  }, [money]);

  const sortedTransactions = useMemo(() => {
    return [...stats.entries].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [stats.entries]);

  const handleAdd = () => {
    const num = parseFloat(amount.replace(',', '.'));
    if (isNaN(num) || num <= 0) {
      Toast.show({ type: 'error', text1: 'Ungültiger Betrag' });
      return;
    }

    addMoneyEntry({
      amount: num,
      type: addType,
      category: category || 'Sonstiges',
      note: note.trim(),
      date: new Date().toISOString(),
    });

    if (addType === 'income') {
      addXP(10);
    }

    setAmount('');
    setCategory('');
    setNote('');
    setShowAdd(false);
    Toast.show({ type: 'success', text1: 'Schatzkammer aktualisiert! 💰' });
  };

  return (
    <View style={styles.container}>
      <View style={styles.ambientGlow} />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Pressable onPress={() => setScreen('home')} style={styles.backButton}>
          <ArrowLeft size={18} color={THEME.colors.foreground} />
        </Pressable>
        <Text style={styles.headerTitle}>Schatzkammer</Text>
        <View style={styles.balanceBadge}>
          <Wallet size={14} color={THEME.colors.primary} />
          <Text style={styles.balanceBadgeText}>{stats.balance.toFixed(2)}€</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Balance Card */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Dein Vermögen</Text>
          <Text style={[styles.balanceBig, { color: stats.balance >= 0 ? '#22c55e' : '#ef4444' }]}>
            {stats.balance.toFixed(2)} €
          </Text>

          <View style={styles.statsDivider} />

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <View style={[styles.statIcon, { backgroundColor: 'rgba(34, 197, 94, 0.1)' }]}>
                <TrendingUp size={14} color="#22c55e" />
              </View>
              <View>
                <Text style={styles.statLabel}>Einnahmen</Text>
                <Text style={styles.statVal}>+{stats.income.toFixed(2)}€</Text>
              </View>
            </View>
            <View style={styles.statItem}>
              <View style={[styles.statIcon, { backgroundColor: 'rgba(239, 68, 68, 0.1)' }]}>
                <TrendingDown size={14} color="#ef4444" />
              </View>
              <View>
                <Text style={styles.statLabel}>Ausgaben</Text>
                <Text style={styles.statVal}>-{stats.expense.toFixed(2)}€</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Transactions list */}
        <View style={styles.txSection}>
          <Text style={styles.sectionTitle}>Transaktions-Chronik</Text>
          {sortedTransactions.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>Die Chronik ist noch leer...</Text>
            </View>
          ) : (
            sortedTransactions.map((tx) => (
              <View key={tx.id} style={styles.txItem}>
                <View style={[styles.txIconBox, { backgroundColor: tx.type === 'income' ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)' }]}>
                  {tx.type === 'income' ? <TrendingUp size={16} color="#22c55e" /> : <TrendingDown size={16} color="#ef4444" />}
                </View>
                <View style={styles.txInfo}>
                  <Text style={styles.txCategory}>{tx.category}</Text>
                  {tx.note ? <Text style={styles.txNote}>{tx.note}</Text> : null}
                </View>
                <View style={styles.txRight}>
                  <Text style={[styles.txAmount, { color: tx.type === 'income' ? '#22c55e' : THEME.colors.foreground }]}>
                    {tx.type === 'income' ? '+' : '-'}{tx.amount.toFixed(2)} €
                  </Text>
                  <Pressable onPress={() => removeMoneyEntry(tx.id)} style={styles.txDelete}>
                    <Trash2 size={12} color="rgba(255,255,255,0.15)" />
                  </Pressable>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* FAB */}
      <Pressable
        onPress={() => setShowAdd(true)}
        style={({ pressed }) => [styles.fab, pressed && { opacity: 0.8, transform: [{ scale: 0.95 }] }]}
      >
        <Plus size={24} color="white" />
      </Pressable>

      {/* Add Modal */}
      {showAdd && (
        <View style={styles.modalOverlay}>
          <Pressable style={styles.modalDismiss} onPress={() => setShowAdd(false)} />
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Neuer Schatz-Eintrag</Text>
              <Pressable onPress={() => setShowAdd(false)} style={styles.closeBtn}>
                <X size={20} color={THEME.colors.foreground} />
              </Pressable>
            </View>

            <View style={styles.addTypeToggle}>
              <Pressable
                onPress={() => setAddType('expense')}
                style={[styles.typeOption, addType === 'expense' && styles.typeActiveNeg]}
              >
                <Text style={[styles.typeText, addType === 'expense' && styles.typeTextActive]}>Ausgabe</Text>
              </Pressable>
              <Pressable
                onPress={() => setAddType('income')}
                style={[styles.typeOption, addType === 'income' && styles.typeActivePos]}
              >
                <Text style={[styles.typeText, addType === 'income' && styles.typeTextActive]}>Einnahme</Text>
              </Pressable>
            </View>

            <View style={styles.form}>
              <View style={styles.inputBox}>
                <Text style={styles.innerLabel}>Betrag (€)</Text>
                <TextInput
                  placeholder="0,00"
                  placeholderTextColor={THEME.colors.mutedForeground}
                  value={amount}
                  onChangeText={setAmount}
                  keyboardType="numeric"
                  style={styles.textInput}
                />
              </View>

              <View style={styles.inputBox}>
                <Text style={styles.innerLabel}>Kommentar (optional)</Text>
                <TextInput
                  placeholder="Was wurde gekauft?"
                  placeholderTextColor={THEME.colors.mutedForeground}
                  value={note}
                  onChangeText={setNote}
                  style={styles.textInput}
                />
              </View>

              <View style={styles.catSection}>
                <Text style={styles.innerLabel}>Kategorie</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
                  {CATEGORIES[addType].map(cat => (
                    <Pressable
                      key={cat}
                      onPress={() => setCategory(cat)}
                      style={[styles.catChip, category === cat && styles.catChipActive]}
                    >
                      <Text style={[styles.catChipText, category === cat && styles.catChipTextActive]}>{cat}</Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>
            </View>

            <Pressable onPress={handleAdd} style={styles.saveBtn}>
              <Text style={styles.saveBtnText}>Im Buch festhalten</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  ambientGlow: {
    position: 'absolute',
    top: -50,
    left: -50,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(139, 92, 246, 0.03)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: THEME.colors.card,
    borderWidth: 1,
    borderColor: THEME.colors.cardBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: THEME.colors.foreground,
    fontFamily: THEME.fonts.display,
  },
  balanceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: THEME.colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.colors.cardBorder,
  },
  balanceBadgeText: {
    color: THEME.colors.foreground,
    fontSize: 12,
    fontWeight: 'bold',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 120,
  },
  balanceCard: {
    backgroundColor: THEME.colors.card,
    borderRadius: THEME.radius.xxl,
    padding: 24,
    borderWidth: 1,
    borderColor: THEME.colors.cardBorder,
    alignItems: 'center',
    marginBottom: 28,
    ...THEME.glow,
  },
  balanceLabel: {
    color: THEME.colors.mutedForeground,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  balanceBig: {
    fontSize: 42,
    fontWeight: 'bold',
    fontFamily: THEME.fonts.display,
  },
  statsDivider: {
    width: '100%',
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
    marginVertical: 20,
  },
  statsRow: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-around',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statLabel: {
    color: THEME.colors.mutedForeground,
    fontSize: 11,
    fontWeight: '600',
  },
  statVal: {
    color: THEME.colors.foreground,
    fontSize: 15,
    fontWeight: 'bold',
  },
  txSection: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: THEME.colors.mutedForeground,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 8,
    marginLeft: 4,
    fontFamily: THEME.fonts.display,
  },
  txItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.colors.card,
    borderRadius: THEME.radius.xl,
    padding: 14,
    borderWidth: 1,
    borderColor: THEME.colors.cardBorder,
  },
  txIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  txInfo: {
    flex: 1,
    marginLeft: 14,
  },
  txCategory: {
    color: THEME.colors.foreground,
    fontSize: 15,
    fontWeight: 'bold',
  },
  txNote: {
    color: THEME.colors.mutedForeground,
    fontSize: 12,
    marginTop: 2,
  },
  txRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  txAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: THEME.fonts.display,
  },
  txDelete: {
    padding: 2,
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: THEME.colors.mutedForeground,
    fontSize: 14,
    fontStyle: 'italic',
  },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: THEME.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...THEME.glow,
  },
  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'flex-end',
    zIndex: 1000,
  },
  modalDismiss: {
    flex: 1,
  },
  modalContent: {
    backgroundColor: THEME.colors.background,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    paddingBottom: 40,
    borderWidth: 1,
    borderColor: THEME.colors.cardBorder,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: THEME.colors.foreground,
    fontFamily: THEME.fonts.display,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: THEME.colors.card,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addTypeToggle: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 24,
  },
  typeOption: {
    flex: 1,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.03)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  typeActivePos: {
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    borderColor: 'rgba(34, 197, 94, 0.3)',
  },
  typeActiveNeg: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  typeText: {
    color: THEME.colors.mutedForeground,
    fontSize: 14,
    fontWeight: 'bold',
  },
  typeTextActive: {
    color: THEME.colors.foreground,
  },
  form: {
    gap: 20,
    marginBottom: 32,
  },
  inputBox: {
    gap: 8,
  },
  innerLabel: {
    fontSize: 11,
    fontWeight: 'bold',
    color: THEME.colors.mutedForeground,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginLeft: 4,
  },
  textInput: {
    height: 56,
    backgroundColor: THEME.colors.card,
    borderRadius: THEME.radius.lg,
    paddingHorizontal: 16,
    color: THEME.colors.foreground,
    fontSize: 16,
    borderWidth: 1,
    borderColor: THEME.colors.cardBorder,
  },
  catSection: {
    gap: 12,
  },
  catScroll: {
    flexDirection: 'row',
  },
  catChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: THEME.colors.card,
    marginRight: 8,
    borderWidth: 1,
    borderColor: THEME.colors.cardBorder,
  },
  catChipActive: {
    backgroundColor: THEME.colors.primary,
    borderColor: THEME.colors.primary,
  },
  catChipText: {
    color: THEME.colors.mutedForeground,
    fontSize: 13,
  },
  catChipTextActive: {
    color: 'white',
    fontWeight: 'bold',
  },
  saveBtn: {
    height: 60,
    backgroundColor: THEME.colors.primary,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    ...THEME.glow,
  },
  saveBtnText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: THEME.fonts.display,
  },
});
