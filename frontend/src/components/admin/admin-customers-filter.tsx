import { useActionCreators, useDispatch, useSelector } from '@store/hooks'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
    customersActions,
    customersSelector,
} from '../../services/slice/customers'
import { fetchCustomersWithFilters } from '../../services/slice/customers/thunk'
import { AppRoute } from '../../utils/constants'
import { FiltersCustomers } from '../../services/slice/customers/type'
import Filter from '../filter'
import styles from './admin.module.scss'
import { customersFilterFields } from './helpers/customersFilterFields'
import serializeFilterValue from '../filter/helpers/serialize-filter-value'

export default function AdminFilterCustomers() {
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const [_, setSearchParams] = useSearchParams()
    const { updateFilter, clearFilters } = useActionCreators(customersActions)
    const filterCustomersOption = useSelector(
        customersSelector.selectFilterOption
    )
    const handleFilter = (filters: Record<string, unknown>) => {
        const filterValues: Partial<FiltersCustomers> = {
            registrationDateFrom: serializeFilterValue(
                filters.registrationDateFrom
            ),
            registrationDateTo: serializeFilterValue(
                filters.registrationDateTo
            ),
            lastOrderDateFrom: serializeFilterValue(filters.lastOrderDateFrom),
            lastOrderDateTo: serializeFilterValue(filters.lastOrderDateTo),
            totalAmountFrom:
                Number(serializeFilterValue(filters.totalAmountFrom)) || 0,
            totalAmountTo:
                Number(serializeFilterValue(filters.totalAmountTo)) || 0,
            orderCountFrom:
                Number(serializeFilterValue(filters.orderCountFrom)) || 0,
            orderCountTo:
                Number(serializeFilterValue(filters.orderCountTo)) || 0,
        }
        dispatch(updateFilter(filterValues))
        const queryParams: { [key: string]: string } = {}
        Object.entries(filterValues).forEach(([key, value]) => {
            if (value !== undefined && value !== '' && value !== 0) {
                queryParams[key] = String(value)
            }
        })
        setSearchParams(queryParams)
        navigate(
            `${AppRoute.AdminCustomers}?${new URLSearchParams(
                queryParams
            ).toString()}`
        )
    }

    const handleClearFilters = () => {
        dispatch(clearFilters())
        setSearchParams({})
        dispatch(fetchCustomersWithFilters({}))
        navigate(AppRoute.AdminCustomers)
    }

    return (
        <>
            <h2 className={styles.admin__title}>Фильтры</h2>
            <Filter
                fields={customersFilterFields}
                onFilter={handleFilter}
                defaultValue={filterCustomersOption}
                onClear={handleClearFilters}
            />
        </>
    )
}
