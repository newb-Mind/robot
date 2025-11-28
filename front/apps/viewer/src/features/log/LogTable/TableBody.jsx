import { ImSpinner } from '@repo/components/icons';
import Modal, { useModal } from '@repo/components/modal';
import { formatTimestamp } from '@repo/components/toast/utils';
import { useVirtualizer } from '@tanstack/react-virtual';
import React, { useCallback, useMemo } from 'react';
import { useEffect } from 'react';
import { useState } from 'react';
import { useRef } from 'react';
import { useSelector } from 'react-redux';


export default function TableBody({ columns }) {
    const { items: data, loading } = useSelector((s) => s.log);
    const { open, show, hide } = useModal()
    const [selectedRow, setSelectedRow] = useState(null);
    const parentRef = useRef(null);

    const rowVirtualizer = useVirtualizer({
        count: (data || []).length,
        getScrollElement: () => parentRef.current,
        estimateSize: () => 34,
        overscan: 10,
    });
    useEffect(() => {
        if (selectedRow) { show() }
    }, [selectedRow])


    const virtualRows = rowVirtualizer.getVirtualItems();
    const totalSize = rowVirtualizer.getTotalSize();



    if (loading) {
        return <div className="flex justify-center items-center h-full text-slate-500">
            <ImSpinner className='size-5 animate-spin' />
            로딩중
        </div>
    }
    if (!data || data.length === 0) {
        return (
            <div className="flex justify-center items-center h-full text-slate-500">
                표시할 로그가 없습니다.
            </div>
        );
    }


    const getCellStyle = (column) => {
        return {
            flex: column.size === 1 ? 1 : `0 0 ${column.size}px`,
            minWidth: column.size === 1 ? '200px' : `${column.size}px`,
        };
    }


    return (
        <div
            ref={parentRef}
            className="flex-1 overflow-y-auto relative text-slate-300 select-none"
        >

            <div
                className="relative"
                style={{
                    height: `${totalSize}px`,
                }}
            >
                {virtualRows.map((virtualRow) => {


                    const rowIndex = virtualRow.index;
                    const row = data[rowIndex];

                    if (!row) return null;


                    const rowStyle = {
                        height: `${virtualRow.size}px`,
                        transform: `translateY(${virtualRow.start}px)`,
                    };

                    return (
                        <div
                            key={virtualRow.key}
                            onDoubleClick={(e) => { setSelectedRow(row) }}
                            className="cursor-pointer flex absolute top-0 left-0 w-full border-b border-border hover:bg-slate-800 transition-colors"
                            style={{ ...rowStyle }}
                        >
                            {columns.map((column, colIndex) => {

                                const accessorKey = column.accessorKey || column.accessor;
                                const value = getValue(row, accessorKey);


                                const levelColor =
                                    accessorKey === 'level'
                                        ? value === "ERROR" ? "text-red-400" :
                                            value === "WARN" ? "text-yellow-400" :
                                                value === "INFO" ? "text-blue-400" : ""
                                        : "";

                                return (
                                    <div
                                        key={accessorKey}
                                        className={`p-2 truncate text-sm border-r border-border ${levelColor}`}
                                        style={getCellStyle(column)}
                                    >
                                        {value}
                                    </div>
                                );
                            })}
                        </div>
                    )
                })}
            </div>
            <div >
                <Modal title={"Log 상세보기"} open={open} className='text-white' onClose={hide} >
                    <LogDetailModal log={selectedRow} />
                </Modal>
            </div>

        </div>
    );
}


function LogDetailModal({ log }) {

    // 로그 데이터가 없을 경우 렌더링하지 않음
    if (!log) return null;

    // 가독성을 위해 필드 목록을 정의
    const fields = [
        { label: 'ID', key: 'id' },
        { label: 'Service', key: 'service' },
        { label: 'Level', key: 'level', colorClass: getLevelColor(log.level) },
        { label: 'Event', key: 'event' },
        { label: 'Message', key: 'message', fullWidth: true },
        { label: 'Log Timestamp', key: 'ts', format: formatTimestamp },
        { label: 'DB Created At', key: 'created_at', format: formatTimestamp },
    ];

    // JSON 원본 데이터를 보기 좋게 포맷팅
    const formattedJson = useMemo(() => {
        return JSON.stringify(log, null, 2);
    }, [log]);


    return (
        <div className="text-slate-300 space-y-4">

            {/* 1. 핵심 필드 테이블 */}
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 border border-slate-700 p-3 rounded bg-slate-800/50 text-sm">
                {fields
                    .filter(f => !f.fullWidth) // 전체 너비가 아닌 필드만 표시
                    .map((field) => (
                        <div key={field.key} className="flex flex-col">
                            <span className="font-semibold text-slate-400 text-xs">{field.label}</span>
                            <span className={field.colorClass || 'text-slate-300 break-words'}>
                                {field.format ? field.format(log[field.key]) : log[field.key]}
                            </span>
                        </div>
                    ))}
            </div>

            {/* 2. Message 필드 (전체 너비) */}
            <div className="space-y-2">
                <span className="font-semibold text-slate-400 text-sm">Message</span>
                <div className="p-3 border border-slate-700 rounded bg-slate-800 text-sm">
                    <pre className={`whitespace-pre-wrap ${getLevelColor(log.level)}`}>
                        {log.message}
                    </pre>
                </div>
            </div>

            {/* 3. 원본 JSON 데이터 */}
            <div className="space-y-2">
                <span className="font-semibold text-slate-400 text-sm">Raw Data (JSON)</span>
                <div className="p-3 border border-slate-700 rounded bg-slate-800 overflow-x-auto max-h-48 text-xs">
                    <pre className="text-slate-400">
                        {formattedJson}
                    </pre>
                </div>
            </div>

        </div>
    );
}

const getLevelColor = (level) => {
    switch (level) {
        case 'ERROR':
            return 'text-red-400';
        case 'WARN':
            return 'text-yellow-400';
        case 'INFO':
            return 'text-blue-400';
        default:
            return 'text-slate-300';
    }
};

function getValue(row, accessorKey) {
    const value = row[accessorKey];
    if (accessorKey === 'ts') {
        return formatTimestamp(value)
    } else {
        return String(value)
    }
}