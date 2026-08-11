/**
 * Resolves nested sheet cell objects (e.g., { value: "..." } or { stringValue: "..." })
 * to pristine primitives (strings, numbers, booleans) safely.
 */
export function getCellValueAsPrimitive(cell: any): any {
  if (cell === null || cell === undefined) return "";
  if (typeof cell === 'object') {
    const cellValueKeys = ['value', 'text', 'formattedValue', 'stringValue', 'displayValue', 'content', 'cellValue'];
    for (const key of cellValueKeys) {
      if (key in cell && cell[key] !== undefined && typeof cell[key] !== 'object') {
        return cell[key];
      }
    }
    
    const entries = Object.entries(cell);
    if (entries.length === 1 && typeof entries[0][1] !== 'object' && entries[0][1] !== null) {
      return entries[0][1];
    }

    for (const [k, v] of entries) {
      if (typeof v !== 'object' && v !== null && v !== undefined && k !== 'id' && k !== 'index') {
        return v;
      }
    }

    try {
      return JSON.stringify(cell);
    } catch {
      return "";
    }
  }
  return cell;
}

/**
 * Deserializes spreadsheet matrix data from Firestore-compatible structures
 * back into standard tabular grids (any[][]).
 */
export function deserializeBackupData(serialized: any): any[][] {
  if (!serialized) return [];

  let resultGrid: any[][] = [];

  if (Array.isArray(serialized) && serialized.length > 0 && !Array.isArray(serialized[0]) && typeof serialized[0] === 'object') {
    const firstItem = serialized[0];
    const isNumericKeys = Object.keys(firstItem).some(k => !isNaN(Number(k)));
    const hasRowOrValueKey = firstItem && ('v' in firstItem || 'values' in firstItem || 'row' in firstItem || 'cells' in firstItem || 'data' in firstItem || 'values_list' in firstItem);

    if (!isNumericKeys && !hasRowOrValueKey) {
      const allKeys = Array.from(new Set(serialized.flatMap(item => item ? Object.keys(item) : [])));
      const headerRow = allKeys;
      const rows = serialized.map(item => {
        if (!item) return allKeys.map(() => "");
        return allKeys.map(key => item[key]);
      });
      resultGrid = [headerRow, ...rows];
    }
  }

  if (resultGrid.length === 0) {
    if (Array.isArray(serialized)) {
      if (serialized.every(item => Array.isArray(item))) {
        resultGrid = serialized;
      } else {
        resultGrid = serialized.map((item: any) => {
          if (Array.isArray(item)) return item;
          if (item && typeof item === 'object') {
            const rawRow = item.v || item.values || item.row || item.cells || item.data || item.values_list;
            if (Array.isArray(rawRow)) {
              return rawRow;
            }
            const keys = Object.keys(item).filter(k => !isNaN(Number(k)));
            if (keys.length > 0) {
              const maxIdx = Math.max(...keys.map(Number));
              const rowArr = new Array(maxIdx + 1).fill("");
              keys.forEach(k => {
                rowArr[Number(k)] = item[k];
              });
              return rowArr;
            }
          }
          return [item];
        });
      }
    } else if (typeof serialized === 'object') {
      if (serialized.rows && Array.isArray(serialized.rows)) {
        resultGrid = deserializeBackupData(serialized.rows);
      } else if (serialized.values && Array.isArray(serialized.values)) {
        resultGrid = deserializeBackupData(serialized.values);
      } else {
        const rowKeys = Object.keys(serialized).filter(k => !isNaN(Number(k)));
        if (rowKeys.length > 0) {
          const maxIdx = Math.max(...rowKeys.map(Number));
          const grid: any[][] = new Array(maxIdx + 1);
          rowKeys.forEach(k => {
            const rowVal = serialized[k];
            if (Array.isArray(rowVal)) {
              grid[Number(k)] = rowVal;
            } else if (rowVal && typeof rowVal === 'object') {
              const innerVal = rowVal.v || rowVal.values || rowVal.row || rowVal.cells || rowVal.data || rowVal.values_list;
              if (Array.isArray(innerVal)) {
                grid[Number(k)] = innerVal;
              } else {
                grid[Number(k)] = [rowVal];
              }
            } else {
              grid[Number(k)] = [rowVal];
            }
          });
          for (let i = 0; i < grid.length; i++) {
            if (!grid[i]) grid[i] = [];
          }
          resultGrid = grid;
        }
      }
    }
  }

  if (resultGrid && resultGrid.length > 0) {
    return resultGrid.map(row => {
      if (!Array.isArray(row)) return [];
      return row.map(cell => getCellValueAsPrimitive(cell));
    });
  }

  return [];
}
