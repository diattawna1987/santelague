import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import { Plus, Trash2, Calculator } from "lucide-react-native";

interface Party {
  id: string;
  name: string;
  votes: string;
}

interface Result {
  party: string;
  votes: number;
  seats: number;
  quotients: number[];
}

export default function SainteLagueScreen() {
  const [parties, setParties] = useState<Party[]>([
    { id: "1", name: "", votes: "" },
  ]);
  const [totalSeats, setTotalSeats] = useState<string>("120");
  const [femaleSeats, setFemaleSeats] = useState<string>("0");
  const [minThreshold, setMinThreshold] = useState<string>("5");
  const [results, setResults] = useState<Result[] | null>(null);
  const [femaleSeatsDistribution, setFemaleSeatsDistribution] = useState<{ party: string; femaleSeats: number }[]>([]);
  const [excludedParties, setExcludedParties] = useState<{ name: string; votes: number; percentage: number }[]>([]);

  const addParty = () => {
    setParties([
      ...parties,
      { id: Date.now().toString(), name: "", votes: "" },
    ]);
  };

  const removeParty = (id: string) => {
    if (parties.length > 1) {
      setParties(parties.filter((p) => p.id !== id));
    }
  };

  const updateParty = (id: string, field: "name" | "votes", value: string) => {
    setParties(
      parties.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    );
  };

  const calculateSeats = () => {
    const validParties = parties.filter(
      (p) => p.name.trim() && p.votes.trim() && parseInt(p.votes) > 0
    );

    if (validParties.length === 0) {
      Alert.alert("خطأ", "الرجاء إدخال حزب واحد على الأقل مع عدد أصوات صحيح");
      return;
    }

    const seats = parseInt(totalSeats);
    if (!seats || seats <= 0) {
      Alert.alert("خطأ", "الرجاء إدخال عدد مقاعد صحيح");
      return;
    }

    const threshold = parseFloat(minThreshold);
    if (isNaN(threshold) || threshold < 0 || threshold > 100) {
      Alert.alert("خطأ", "الرجاء إدخال نسبة صحيحة (0-100)");
      return;
    }

    const totalVotes = validParties.reduce((sum, p) => sum + parseInt(p.votes), 0);
    const thresholdVotes = (totalVotes * threshold) / 100;

    const qualifiedParties = validParties.filter(
      (p) => parseInt(p.votes) >= thresholdVotes
    );

    const excluded = validParties
      .filter((p) => parseInt(p.votes) < thresholdVotes)
      .map((p) => ({
        name: p.name,
        votes: parseInt(p.votes),
        percentage: (parseInt(p.votes) / totalVotes) * 100,
      }));

    setExcludedParties(excluded);

    if (qualifiedParties.length === 0) {
      Alert.alert("تنبيه", `لا يوجد أحزاب تجاوزت الحد الأدنى (${threshold}%)`);
      setResults([]);
      return;
    }

    const partiesData = qualifiedParties.map((p) => ({
      name: p.name,
      votes: parseInt(p.votes),
      seats: 0,
      quotients: [] as number[],
    }));

    const quotients: { partyIndex: number; quotient: number; divisor: number }[] = [];

    partiesData.forEach((party, index) => {
      for (let i = 0; i < seats; i++) {
        const divisor = 2 * i + 1;
        quotients.push({
          partyIndex: index,
          quotient: party.votes / divisor,
          divisor,
        });
      }
    });

    quotients.sort((a, b) => b.quotient - a.quotient);

    for (let i = 0; i < seats; i++) {
      const winner = quotients[i];
      partiesData[winner.partyIndex].seats++;
      partiesData[winner.partyIndex].quotients.push(winner.quotient);
    }

    const calculatedResults = partiesData.map((p) => ({
      party: p.name,
      votes: p.votes,
      seats: p.seats,
      quotients: p.quotients,
    }));

    setResults(calculatedResults);

    const femaleSeatsCount = parseInt(femaleSeats);
    if (femaleSeatsCount > 0 && calculatedResults.length > 0) {
      const minSeatsInQualified = Math.min(...calculatedResults.map(r => r.seats));
      const femaleDistribution: { party: string; femaleSeats: number }[] = [];
      
      calculatedResults.forEach((result) => {
        const femaleSeatsForParty = Math.floor((result.seats / minSeatsInQualified) * minSeatsInQualified * (femaleSeatsCount / seats));
        if (femaleSeatsForParty > 0) {
          femaleDistribution.push({
            party: result.party,
            femaleSeats: femaleSeatsForParty,
          });
        }
      });

      let distributedFemaleSeats = femaleDistribution.reduce((sum, p) => sum + p.femaleSeats, 0);
      
      while (distributedFemaleSeats < femaleSeatsCount) {
        const sortedBySeats = [...calculatedResults].sort((a, b) => b.seats - a.seats);
        for (const result of sortedBySeats) {
          if (distributedFemaleSeats >= femaleSeatsCount) break;
          const existing = femaleDistribution.find(f => f.party === result.party);
          if (existing) {
            existing.femaleSeats++;
          } else {
            femaleDistribution.push({ party: result.party, femaleSeats: 1 });
          }
          distributedFemaleSeats++;
        }
      }

      setFemaleSeatsDistribution(femaleDistribution);
    } else {
      setFemaleSeatsDistribution([]);
    }
  };

  const reset = () => {
    setParties([{ id: "1", name: "", votes: "" }]);
    setTotalSeats("11");
    setFemaleSeats("3");
    setMinThreshold("5");
    setResults(null);
    setFemaleSeatsDistribution([]);
    setExcludedParties([]);
  };

  return (
    <View style={styles.container}>
       <Text style={styles.creator}>برمجة: ضياء عطاونة</Text>
       <Text style={styles.creator}>صدقة جارية عن روح والدي المرحوم الاستاذ ::اسماعيل  عطاونة ::</Text>

      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>الرجاء ادخال البيانات الصحيحة</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>إجمالي عدد المقاعد</Text>
              <TextInput
                style={styles.input}
                value={totalSeats}
                onChangeText={setTotalSeats}
                keyboardType="number-pad"
                placeholder="11"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>عدد مقاعد النساء</Text>
              <TextInput
                style={styles.input}
                value={femaleSeats}
                onChangeText={setFemaleSeats}
                keyboardType="number-pad"
                placeholder="0"
              />
              <Text style={styles.helperText}>
                سيتم توزيع مقاعد النساء على الأحزاب بناءً على توزيع المقاعد
              </Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>الحد الأدنى للتأهل (%)</Text>
              <TextInput
                style={styles.input}
                value={minThreshold}
                onChangeText={setMinThreshold}
                keyboardType="decimal-pad"
                placeholder="5"
              />
              <Text style={styles.helperText}>
                الأحزاب التي تحصل على أقل من هذه النسبة من الأصوات لن تحصل على مقاعد
              </Text>
            </View>

            <View style={styles.divider} />

            <Text style={styles.sectionTitle}>الأحزاب والأصوات</Text>

            {parties.map((party, index) => (
              <View key={party.id} style={styles.partyRow}>
                <View style={styles.partyInputs}>
                  <View style={styles.inputWrapper}>
                    <Text style={styles.inputLabel}>اسم الحزب</Text>
                    <TextInput
                      style={styles.partyInput}
                      value={party.name}
                      onChangeText={(text) => updateParty(party.id, "name", text)}
                      placeholder={`الحزب ${index + 1}`}
                    />
                  </View>
                  <View style={styles.inputWrapper}>
                    <Text style={styles.inputLabel}>عدد الأصوات</Text>
                    <TextInput
                      style={styles.partyInput}
                      value={party.votes}
                      onChangeText={(text) => updateParty(party.id, "votes", text)}
                      keyboardType="number-pad"
                      placeholder="0"
                    />
                  </View>
                </View>
                {parties.length > 1 && (
                  <TouchableOpacity
                    onPress={() => removeParty(party.id)}
                    style={styles.deleteButton}
                  >
                    <Trash2 size={20} color="#ef4444" />
                  </TouchableOpacity>
                )}
              </View>
            ))}

            <TouchableOpacity onPress={addParty} style={styles.addButton}>
              <Plus size={20} color="#1e3a5f" />
              <Text style={styles.addButtonText}>إضافة حزب</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.buttonRow}>
            <TouchableOpacity
              onPress={calculateSeats}
              style={styles.calculateButton}
            >
              <Calculator size={20} color="#fff" />
              <Text style={styles.calculateButtonText}>احسب التوزيع</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={reset} style={styles.resetButton}>
              <Text style={styles.resetButtonText}>إعادة تعيين</Text>
            </TouchableOpacity>
          </View>

          {results && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>نتائج التوزيع</Text>

              <View style={styles.resultsHeader}>
                <Text style={styles.resultsHeaderText}>
                  إجمالي الأصوات:{" "}
                  {parties
                    .filter((p) => p.votes.trim() && parseInt(p.votes) > 0)
                    .reduce((sum, p) => sum + parseInt(p.votes), 0)
                    .toLocaleString("ar-EG")}
                </Text>
                <Text style={styles.resultsHeaderText}>
                  المقاعد الموزعة:{" "}
                  {results.reduce((sum, r) => sum + r.seats, 0)}
                </Text>
              </View>

              {excludedParties.length > 0 && (
                <View style={styles.excludedSection}>
                  <Text style={styles.excludedTitle}>
                    أحزاب لم تتجاوز الحد الأدنى ({minThreshold}%)
                  </Text>
                  {excludedParties.map((party, index) => (
                    <View key={index} style={styles.excludedCard}>
                      <View style={styles.excludedHeader}>
                        <Text style={styles.excludedPartyName}>{party.name}</Text>
                        <Text style={styles.excludedPercentage}>
                          {party.percentage.toFixed(2)}%
                        </Text>
                      </View>
                      <Text style={styles.excludedVotes}>
                        الأصوات: {party.votes.toLocaleString("ar-EG")}
                      </Text>
                    </View>
                  ))}
                </View>
              )}

              {results.length > 0 && (
                <View style={styles.qualifiedSection}>
                  <Text style={styles.qualifiedTitle}>الأحزاب المؤهلة</Text>
                  {results.map((result, index) => {
                    const totalVotes = parties
                      .filter((p) => p.votes.trim() && parseInt(p.votes) > 0)
                      .reduce((sum, p) => sum + parseInt(p.votes), 0);
                    const femaleSeatsForParty = femaleSeatsDistribution.find(
                      (f) => f.party === result.party
                    )?.femaleSeats || 0;
                    return (
                      <View key={index} style={styles.resultCard}>
                        <View style={styles.resultHeader}>
                          <Text style={styles.partyName}>{result.party}</Text>
                          <View style={styles.seatsBox}>
                            <Text style={styles.seatsNumber}>{result.seats}</Text>
                            <Text style={styles.seatsLabel}>مقعد</Text>
                          </View>
                        </View>

                        <View style={styles.resultDetails}>
                          <Text style={styles.votesText}>
                            الأصوات: {result.votes.toLocaleString("ar-EG")}
                          </Text>
                          <Text style={styles.percentageText}>
                            {((result.votes / totalVotes) * 100).toFixed(1)}%
                          </Text>
                        </View>

                        {femaleSeatsForParty > 0 && (
                          <View style={styles.femaleSeatsInfo}>
                            <Text style={styles.femaleSeatsText}>
                              مقاعد النساء: {femaleSeatsForParty}
                            </Text>
                          </View>
                        )}

                        <View style={styles.seatsBar}>
                          <View
                            style={[
                              styles.seatsBarFill,
                              {
                                width: `${(result.seats / parseInt(totalSeats)) * 100}%`,
                              },
                            ]}
                          />
                          
                        </View>
                        
                      </View>
                      
                    );
                  })}
                </View>
              )}
            </View>
          )}
                      
        </View>
         <Text style={styles.creator}>برمجة: ضياء عطاونة</Text>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f0f4f8",
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1e3a5f",
    marginBottom: 16,
    textAlign: "right",
  },
  creator: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1e3a5f",
    marginBottom: 16,
    textAlign: "center",
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
    textAlign: "right",
  },
  input: {
    backgroundColor: "#f9fafb",
    borderWidth: 2,
    borderColor: "#e5e7eb",
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    textAlign: "right",
  },
  divider: {
    height: 1,
    backgroundColor: "#e5e7eb",
    marginVertical: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 16,
    textAlign: "right",
  },
  partyRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 8,
  },
  partyInputs: {
    flex: 1,
    gap: 8,
  },
  inputWrapper: {
    gap: 4,
  },
  inputLabel: {
    fontSize: 14,
    color: "#6b7280",
    textAlign: "right",
  },
  partyInput: {
    backgroundColor: "#f9fafb",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 8,
    padding: 10,
    fontSize: 15,
    textAlign: "right",
  },
  deleteButton: {
    padding: 8,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#e0e7ff",
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
    gap: 8,
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1e3a5f",
  },
  buttonRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  calculateButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1e3a5f",
    borderRadius: 12,
    padding: 16,
    gap: 8,
  },
  calculateButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
  },
  resetButton: {
    paddingHorizontal: 20,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#e5e7eb",
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#6b7280",
  },
  resultsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#f0f4f8",
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  resultsHeaderText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
  },
  resultCard: {
    backgroundColor: "#f9fafb",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  resultHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  partyName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1e3a5f",
    flex: 1,
  },
  seatsBox: {
    backgroundColor: "#1e3a5f",
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignItems: "center",
    minWidth: 60,
  },
  seatsNumber: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
  },
  seatsLabel: {
    fontSize: 12,
    color: "#e0e7ff",
  },
  resultDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  votesText: {
    fontSize: 14,
    color: "#6b7280",
  },
  percentageText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#059669",
  },
  seatsBar: {
    height: 8,
    backgroundColor: "#e5e7eb",
    borderRadius: 4,
    overflow: "hidden",
  },
  seatsBarFill: {
    height: "100%",
    backgroundColor: "#1e3a5f",
    borderRadius: 4,
  },
  helperText: {
    fontSize: 12,
    color: "#9ca3af",
    marginTop: 4,
    textAlign: "right",
    lineHeight: 16,
  },
  excludedSection: {
    marginBottom: 20,
    backgroundColor: "#fef2f2",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#fecaca",
  },
  excludedTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#991b1b",
    marginBottom: 12,
    textAlign: "right",
  },
  excludedCard: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  excludedHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  excludedPartyName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#374151",
    flex: 1,
  },
  excludedPercentage: {
    fontSize: 14,
    fontWeight: "600",
    color: "#dc2626",
  },
  excludedVotes: {
    fontSize: 13,
    color: "#6b7280",
    textAlign: "right",
  },
  qualifiedSection: {
    marginTop: 8,
  },
  qualifiedTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#059669",
    marginBottom: 12,
    textAlign: "right",
  },
  femaleSeatsInfo: {
    backgroundColor: "#fdf2f8",
    borderRadius: 8,
    padding: 8,
    marginTop: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#fbcfe8",
  },
  femaleSeatsText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#be185d",
    textAlign: "right",
  },
});
