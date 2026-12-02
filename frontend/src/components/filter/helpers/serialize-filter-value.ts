export default function serializeFilterValue(value: unknown): string {
    if (typeof value === 'string' || typeof value === 'number') {
        return String(value)
    }

    if (value !== null && typeof value === 'object' && 'value' in value) {
        const selectedValue = value.value
        if (
            typeof selectedValue === 'string' ||
            typeof selectedValue === 'number'
        ) {
            return String(selectedValue)
        }
    }

    return ''
}
