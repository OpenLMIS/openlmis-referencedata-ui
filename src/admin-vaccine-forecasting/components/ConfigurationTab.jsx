/*
 * This program is part of the OpenLMIS logistics management information system platform software.
 * Copyright © 2017 VillageReach
 *
 * This program is free software: you can redistribute it and/or modify it under the terms
 * of the GNU Affero General Public License as published by the Free Software Foundation, either
 * version 3 of the License, or (at your option) any later version.
 *  
 * This program is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY;
 * without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. 
 * See the GNU Affero General Public License for more details. You should have received a copy of
 * the GNU Affero General Public License along with this program. If not, see
 * http://www.gnu.org/licenses.  For additional information contact info@OpenLMIS.org. 
 */

import React, { useMemo } from 'react';
import Table from '../../react-components/table/table';
import Modal from '../../react-components/modals/Modal';
import ConfigurationModalForm from './ConfigurationModalForm';
import DeleteConfirmation from './DeleteConfirmation';
import RowActions from './RowActions';

/**
 * One configuration list: its table with Edit and Delete on each row, the add button, and the
 * add, edit and delete modals driven by the editor and deletion hooks.
 */
const ConfigurationTab = ({
    addLabel, onAdd, addHint, columns, data, fields, editor, deletion, titleKeys, deleteMessage, formatMessage
}) => {
    const columnsWithActions = useMemo(() => columns.concat([{
        Header: formatMessage('adminVaccineForecasting.actions'),
        accessor: 'id',
        Cell: ({ row }) => (
            <RowActions
                onEdit={() => editor.open({ ...row.original })}
                onDelete={() => deletion.open(row.original)}
                formatMessage={formatMessage}
            />
        )
    }]), [columns]);

    return (
        <div className='admin-buq-row'>
            <div className='admin-buq-main'>
                <div className='admin-buq-table-header'>
                    <button
                        type='button'
                        className={`add admin-buq-table-add-button ${addHint ? 'disabled-button' : ''}`}
                        disabled={!!addHint}
                        onClick={onAdd}
                    >
                        {addLabel}
                    </button>
                    {addHint && <span>{addHint}</span>}
                </div>
                <Table columns={columnsWithActions} data={data} />
            </div>
            <Modal isOpen={!!editor.values}>
                {editor.values &&
                    <ConfigurationModalForm
                        title={formatMessage(editor.values.id ? titleKeys.edit : titleKeys.add)}
                        submitText={formatMessage('adminVaccineForecasting.save')}
                        fields={fields}
                        values={editor.values}
                        errors={editor.errors}
                        formError={editor.formError}
                        onChange={editor.change}
                        onSubmit={editor.submit}
                        onCancel={editor.close}
                        formatMessage={formatMessage}
                    />}
            </Modal>
            <Modal isOpen={!!deletion.item}>
                {deletion.item &&
                    <DeleteConfirmation
                        message={deleteMessage(deletion.item)}
                        error={deletion.error}
                        onConfirm={deletion.confirm}
                        onCancel={deletion.close}
                        formatMessage={formatMessage}
                    />}
            </Modal>
        </div>
    );
};

export default ConfigurationTab;
