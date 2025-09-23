import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { TASK_STATUSES, TaskStatus } from '../../constants';

interface TaskStatusBadgeProps {
    status: TaskStatus;
    showIcon?: boolean;
    size?: 'sm' | 'md' | 'lg';
}

const TaskStatusBadge: React.FC<TaskStatusBadgeProps> = ({
    status,
    showIcon = true,
    size = 'sm'
}) => {
    const { t } = useTranslation();
    const statusConfig = TASK_STATUSES[status];

    if (!statusConfig) {
        return null;
    }

    const getSizeClasses = () => {
        switch (size) {
            case 'sm':
                return {
                    container: 'px-2 py-1',
                    text: 'text-xs',
                    icon: 12
                };
            case 'md':
                return {
                    container: 'px-3 py-1.5',
                    text: 'text-sm',
                    icon: 14
                };
            case 'lg':
                return {
                    container: 'px-4 py-2',
                    text: 'text-base',
                    icon: 16
                };
            default:
                return {
                    container: 'px-2 py-1',
                    text: 'text-xs',
                    icon: 12
                };
        }
    };

    const sizeClasses = getSizeClasses();

    return (
        <View
            className={`${sizeClasses.container} rounded-full flex-row items-center`}
            style={{ backgroundColor: statusConfig.color + '20' }} // Add transparency
        >
            {showIcon && (
                <Ionicons
                    name={statusConfig.icon as any}
                    size={sizeClasses.icon}
                    color={statusConfig.color}
                />
            )}
            <Text
                className={`${sizeClasses.text} font-semibold ml-1`}
                style={{ color: statusConfig.color }}
            >
                {t(statusConfig.translationKey)}
            </Text>
        </View>
    );
};

export default TaskStatusBadge;