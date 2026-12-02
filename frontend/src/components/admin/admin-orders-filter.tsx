import { ordersActions, ordersSelector } from '@slices/orders'
import { useActionCreators, useDispatch, useSelector } from '@store/hooks'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { fetchOrdersWithFilters } from '../../services/slice/orders/thunk'
import { AppRoute } from '../../utils/constants'
import { FiltersOrder } from '../../services/slice/orders/type'
import { StatusType } from '@types'
import Filter from '../filter'
import styles from './admin.module.scss'
import { ordersFilterFields } from './helpers/ordersFilterFields'
import serializeFilterValue from '../filter/helpers/serialize-filter-value'

export default function AdminFilterOrders() {
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const [_, setSearchParams] = useSearchParams()

    const { updateFilter, clearFilters } = useActionCreators(ordersActions)
    const filterOrderOption = useSelector(ordersSelector.selectFilterOption)

    const handleFilter = (filters: Record<string, unknown>) => {
        const rawStatus = serializeFilterValue(filters.status)
        const filterValues: Partial<FiltersOrder> = {
            orderDateFrom: serializeFilterValue(filters.orderDateFrom),
            orderDateTo: serializeFilterValue(filters.orderDateTo),
            status:
                Object.values(StatusType).find(
                    (status) => status === rawStatus
                ) || '',
            totalAmountFrom:
                Number(serializeFilterValue(filters.totalAmountFrom)) || 0,
            totalAmountTo:
                Number(serializeFilterValue(filters.totalAmountTo)) || 0,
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
            `${AppRoute.AdminOrders}?${new URLSearchParams(queryParams).toString()}`
        )
    }

    const handleClearFilters = () => {
        dispatch(clearFilters())
        setSearchParams({})
        dispatch(fetchOrdersWithFilters({}))
        navigate(AppRoute.AdminOrders)
    }

    return (
        <>
            <h2 className={styles.admin__title}>Фильтры</h2>
            <Filter
                fields={ordersFilterFields}
                onFilter={handleFilter}
                onClear={handleClearFilters}
                defaultValue={filterOrderOption}
            />
        </>
    )
}
