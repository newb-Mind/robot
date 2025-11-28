import DateRangePicker from '@repo/components/date-range-picker'

export const columns = [
    {
        accessorKey: "ts", header: "Timestamp", size: 300,
        renderFilter: ({ filters, setFilters }) => (
            <DateRangePicker value={filters.range}
                onChange={(data) =>
                    setFilters({ ...filters, range: data })
                } />
        )
    },
    {
        accessorKey: "level",
        header: "Level",
        size: 90,
        renderFilter: ({ filters, setFilters }) => (
            <select
                className="w-full  bg-background p-1 text-sm"
                value={filters.level}
                onChange={(e) =>
                    setFilters({ ...filters, level: e.target.value })
                }
            >
                <option value="all">ALL</option>
                <option value="INFO">INFO</option>
                <option value="WARN">WARN</option>
                <option value="ERROR">ERROR</option>
            </select>
        )
    },

    {
        accessorKey: "service",
        header: "Service",
        size: 160,
        renderFilter: ({ filters, setFilters }) => (
            <select
                className="w-full   bg-background p-1 text-sm"
                value={filters.service}
                onChange={(e) => {
                    console.log(e, e.target.value)
                    setFilters({ ...filters, service: e.target.value })
                }

                }
            >
                <option value="all">ALL</option>
                <option value="joint-service">Joint Service</option>
                <option value="log-service">Log Service</option>

            </select>
        )
    },

    {
        accessorKey: "event",
        header: "Event",
        size: 260,
        // renderFilter: ({ filters, setFilters }) => (
        //     <input
        //         className="w-full   p-1 text-sm"
        //         placeholder="event"
        //         value={filters.event}
        //         onChange={(e) =>
        //             setFilters({ ...filters, event: e.target.value })
        //         }
        //     />
        // )
    },

    {
        accessorKey: "message",
        header: "Message",
        size: 1,
        renderFilter: ({ filters, setFilters }) => (
            <input
                className="w-full   p-1 text-sm"
                placeholder="message"
                value={filters.message}
                onChange={(e) =>
                    setFilters({ ...filters, message: e.target.value })
                }
            />
        )
    },
];
