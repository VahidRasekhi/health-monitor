import React, { useState, useEffect } from 'react';
import { View, Text, Button, ScrollView, Alert } from 'react-native';
import * as ExpoHealth from 'expo-health';

export default function App() {
  const [permissions, setPermissions] = useState(false);
  const [data, setData] = useState({
    steps: null,
    heartRate: null,
    sleep: null,
  });

  const getHealthData = async () => {
    const isAvailable = await ExpoHealth.isHealthDataAvailable();
    if (!isAvailable) {
      Alert.alert('خطا', 'Health Connect در دسترس نیست.');
      return;
    }

    const permissionsResponse = await ExpoHealth.requestPermissions([
      ExpoHealth.Permissions.ACTIVITY,
      ExpoHealth.Permissions.HEART_RATE,
      ExpoHealth.Permissions.SLEEP,
    ]);

    if (permissionsResponse.error) {
      Alert.alert('خطا', 'دسترسی داده نشد.');
      return;
    }
    setPermissions(true);

    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - 1);

    const stepsResult = await ExpoHealth.getStepCount(startDate, endDate);
    if (!stepsResult.error) {
      setData(prev => ({ ...prev, steps: stepsResult.value }));
    }

    const heartRateResult = await ExpoHealth.getHeartRateSamples(startDate, endDate);
    if (!heartRateResult.error && heartRateResult.data.length > 0) {
      const total = heartRateResult.data.reduce((sum, sample) => sum + sample.value, 0);
      const avg = (total / heartRateResult.data.length).toFixed(0);
      setData(prev => ({ ...prev, heartRate: avg }));
    }

    const sleepResult = await ExpoHealth.getSleepSamples(startDate, endDate);
    if (!sleepResult.error && sleepResult.data.length > 0) {
      let totalSleepMinutes = 0;
      sleepResult.data.forEach(sample => {
        if (sample.value === ExpoHealth.SleepValue.AWAKE) return;
        const duration = (new Date(sample.endDate) - new Date(sample.startDate)) / 1000 / 60;
        totalSleepMinutes += duration;
      });
      const hours = (totalSleepMinutes / 60).toFixed(1);
      setData(prev => ({ ...prev, sleep: hours }));
    }
  };

  useEffect(() => {
    getHealthData();
  }, []);

  return (
    <ScrollView style={{ flex: 1, padding: 20, marginTop: 50 }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 20 }}>
        داشبورد سلامت
      </Text>
      <Button title="بروزرسانی اطلاعات" onPress={getHealthData} />
      
      <View style={{ marginTop: 30 }}>
        <Text style={{ fontSize: 18 }}>🚶 قدم‌ها (24 ساعت اخیر):</Text>
        <Text style={{ fontSize: 22, fontWeight: 'bold' }}>{data.steps ?? 'در حال دریافت...'}</Text>
      </View>

      <View style={{ marginTop: 20 }}>
        <Text style={{ fontSize: 18 }}>❤️ ضربان قلب (میانگین):</Text>
        <Text style={{ fontSize: 22, fontWeight: 'bold' }}>{data.heartRate ?? 'در حال دریافت...'} BPM</Text>
      </View>

      <View style={{ marginTop: 20 }}>
        <Text style={{ fontSize: 18 }}>😴 خواب (کل مدت):</Text>
        <Text style={{ fontSize: 22, fontWeight: 'bold' }}>{data.sleep ?? 'در حال دریافت...'} ساعت</Text>
      </View>

      <View style={{ marginTop: 30 }}>
        <Text style={{ color: 'gray' }}>وضعیت دسترسی: {permissions ? '✅ مجاز' : '⏳ در انتظار...'}</Text>
      </View>
    </ScrollView>
  );
}