import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Car } from 'lucide-react-native';

export default function SplashScreen() {
  return (
    <View className="flex-1 bg-background justify-between items-center px-6 py-12">
      <View className="flex-1 justify-center items-center">
        <View className="w-20 h-20 bg-brand-blue/20 rounded-3xl justify-center items-center mb-6">
          <Car size={40} color="#5b8def" />
        </View>
        <Text className="text-4xl font-extrabold text-white mb-2">AppCar</Text>
        <Text className="text-base text-gray-400 text-center mb-1">
          Sua carona para o Fundão, sem complicação.
        </Text>
        <Text className="text-xs text-gray-500 text-center">
          Caronas UFRJ — Powered by Fluxo Consultoria
        </Text>
      </View>

      <View className="w-full space-y-3">
        <TouchableOpacity className="w-full bg-brand-blue py-4 rounded-2xl items-center active:opacity-80">
          <Text className="text-white font-bold text-base">Entrar</Text>
        </TouchableOpacity>
        <TouchableOpacity className="w-full bg-background-card border border-gray-800 py-4 rounded-2xl items-center active:opacity-80 mt-3">
          <Text className="text-white font-bold text-base">Criar Conta</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
