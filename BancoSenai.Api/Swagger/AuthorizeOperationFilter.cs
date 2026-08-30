using Microsoft.AspNetCore.Authorization;
using Microsoft.OpenApi;
using Swashbuckle.AspNetCore.SwaggerGen;

namespace BancoSenai.Api.Swagger;

public class AuthorizeOperationFilter : IOperationFilter {
    public void Apply(
        OpenApiOperation operation,
        OperationFilterContext context
    ) {
        var hasAuthorize = context.MethodInfo
            .GetCustomAttributes(true)
            .OfType<AuthorizeAttribute>()
            .Any();

        if (!hasAuthorize) return;

        var scheme = new OpenApiSecuritySchemeReference(
            "Bearer",
            context.Document
        );

        operation.Security = [
            new OpenApiSecurityRequirement {
                [scheme] = []
            }
        ];
    }
}