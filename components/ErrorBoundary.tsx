import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

interface Props {
    children: React.ReactNode;
}

interface State {
    hasError: boolean;
    error?: Error;
}

export class ErrorBoundary extends React.Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
        console.error('Error boundary caught an error:', error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <View className="flex-1 justify-center items-center p-6 bg-red-50">
                    <Text className="text-red-800 text-lg font-semibold mb-4">
                        Something went wrong
                    </Text>
                    <Text className="text-red-600 text-center mb-6">
                        {this.state.error?.message || 'An unexpected error occurred'}
                    </Text>
                    <TouchableOpacity
                        className="bg-red-600 px-6 py-3 rounded-lg"
                        onPress={() => this.setState({ hasError: false, error: undefined })}
                    >
                        <Text className="text-white font-semibold">Try Again</Text>
                    </TouchableOpacity>
                </View>
            );
        }

        return this.props.children;
    }
}