/* SPDX-License-Identifier: MIT
 * Bind Node-API to the executable that created the environment. A normal
 * node.exe import can load a different runtime into Bun (or a compiled CLI).
 */
#ifndef TENX_WINDOWS_NAPI_H
#define TENX_WINDOWS_NAPI_H

#include <windows.h>
#include "node_api.h"

#define TENX_NAPI_SYMBOLS(X) \
  X(napi_get_cb_info) \
  X(napi_unwrap) \
  X(napi_throw_type_error) \
  X(napi_throw_error) \
  X(napi_get_value_string_utf8) \
  X(napi_is_buffer) \
  X(napi_get_buffer_info) \
  X(napi_create_object) \
  X(napi_wrap) \
  X(napi_get_boolean) \
  X(napi_get_undefined) \
  X(napi_add_env_cleanup_hook) \
  X(napi_define_properties) \
  X(napi_create_string_utf8) \
  X(napi_set_named_property)

typedef struct {
#define TENX_NAPI_DECLARE(name) __typeof__(&name) name;
  TENX_NAPI_SYMBOLS(TENX_NAPI_DECLARE)
#undef TENX_NAPI_DECLARE
} tenxbrain_napi_api;

static INIT_ONCE tenxbrain_napi_once = INIT_ONCE_STATIC_INIT;
static tenxbrain_napi_api tenxbrain_napi;

static BOOL CALLBACK tenxbrain_bind_napi(PINIT_ONCE once, PVOID parameter, PVOID *context) {
  (void)once; (void)parameter; (void)context;
  HMODULE executable = GetModuleHandleW(NULL);
  if (!executable) return FALSE;
  tenxbrain_napi_api resolved = {0};
#define TENX_NAPI_RESOLVE(name) \
  resolved.name = (__typeof__(resolved.name))GetProcAddress(executable, #name); \
  if (!resolved.name) return FALSE;
  TENX_NAPI_SYMBOLS(TENX_NAPI_RESOLVE)
#undef TENX_NAPI_RESOLVE
  /* Publish only the complete table. InitOnce supplies the cross-thread
   * barrier; module registrations never share an environment or its handles. */
  tenxbrain_napi = resolved;
  return TRUE;
}

static bool tenxbrain_initialize_napi(void) {
  return InitOnceExecuteOnce(&tenxbrain_napi_once, tenxbrain_bind_napi, NULL, NULL) != 0;
}

#define napi_get_cb_info tenxbrain_napi.napi_get_cb_info
#define napi_unwrap tenxbrain_napi.napi_unwrap
#define napi_throw_type_error tenxbrain_napi.napi_throw_type_error
#define napi_throw_error tenxbrain_napi.napi_throw_error
#define napi_get_value_string_utf8 tenxbrain_napi.napi_get_value_string_utf8
#define napi_is_buffer tenxbrain_napi.napi_is_buffer
#define napi_get_buffer_info tenxbrain_napi.napi_get_buffer_info
#define napi_create_object tenxbrain_napi.napi_create_object
#define napi_wrap tenxbrain_napi.napi_wrap
#define napi_get_boolean tenxbrain_napi.napi_get_boolean
#define napi_get_undefined tenxbrain_napi.napi_get_undefined
#define napi_add_env_cleanup_hook tenxbrain_napi.napi_add_env_cleanup_hook
#define napi_define_properties tenxbrain_napi.napi_define_properties
#define napi_create_string_utf8 tenxbrain_napi.napi_create_string_utf8
#define napi_set_named_property tenxbrain_napi.napi_set_named_property
#undef TENX_NAPI_SYMBOLS
#endif
